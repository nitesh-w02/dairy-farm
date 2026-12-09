import FarmApplication from "../models/FarmApplication.js";
import User from "../models/User.js";
import FarmType from "../models/FarmType.js";
import Tenant from "../models/Tenant.js";
import DocumentRequirement from "../models/DocumentRequirement.js";
import Farm from "../models/Farm.js";

const DEFAULT_FARM_TYPES = [
  ["dairy", "Dairy Farm"],
  ["goat", "Goat Farm"],
  ["poultry", "Poultry Farm"],
  ["fish", "Fish Farm"],
  ["sheep", "Sheep Farm"],
];

export const listFarmTypes = async (req, res) => {
  if ((await FarmType.countDocuments()) === 0) {
    await FarmType.insertMany(
      DEFAULT_FARM_TYPES.map(([key, name], displayOrder) => ({
        key,
        name,
        displayOrder,
      })),
    );
  }
  const farmTypes = await FarmType.find({ active: true })
    .sort({ displayOrder: 1, name: 1 })
    .select("key name description")
    .lean();
  if (farmTypes.length) {
    const defaults = [
      [
        "dairy",
        [
          ["land_proof", "Land Ownership / Lease Proof"],
          ["local_permissions", "Applicable Local Permissions"],
          ["animal_records", "Animal Purchase Records"],
          ["veterinary_records", "Veterinary Records"],
          ["fssai", "FSSAI Licence, if applicable"],
        ],
      ],
      [
        "poultry",
        [
          ["land_proof", "Land Ownership / Lease Proof"],
          ["local_permissions", "Applicable Local Permissions"],
          ["procurement_records", "Bird Procurement Records"],
          ["health_records", "Veterinary and Health Records"],
          ["fssai", "FSSAI Licence, if applicable"],
        ],
      ],
      [
        "goat",
        [
          ["land_proof", "Land Ownership / Lease Proof"],
          ["local_permissions", "Applicable Local Permissions"],
          ["purchase_records", "Goat Purchase Records"],
          ["veterinary_records", "Veterinary Records"],
        ],
      ],
    ];
    for (const [key, name] of [
      ["owner_identity", "Owner identity proof"],
      ["farm_address", "Owner address proof"],
    ]) {
      await DocumentRequirement.updateOne(
        { scope: "kyc", farmType: null, key },
        { $setOnInsert: { scope: "kyc", key, name, required: true } },
        { upsert: true },
      );
    }
    for (const type of farmTypes) {
      const defaultsForType = defaults.find(
        ([key]) => key === type.key,
      )?.[1] || [
        ["land_proof", "Land Ownership / Lease Proof"],
        ["local_permissions", "Applicable Local Permissions"],
      ];
      for (const [key, name] of defaultsForType)
        await DocumentRequirement.updateOne(
          { scope: "farm", farmType: type._id, key },
          {
            $setOnInsert: {
              scope: "farm",
              farmType: type._id,
              key,
              name,
              required: false,
            },
          },
          { upsert: true },
        );
    }
  }
  res.json({ farmTypes });
};

export const getPublicDocumentRequirements = async (req, res) => {
  const scope = req.query.scope === "farm" ? "farm" : "kyc";
  const filter = { scope, active: true };
  if (
    scope === "kyc" &&
    !(await DocumentRequirement.exists({ scope: "kyc" }))
  ) {
    await DocumentRequirement.insertMany([
      {
        scope: "kyc",
        key: "owner_identity",
        name: "Owner identity proof",
        required: true,
      },
      {
        scope: "kyc",
        key: "farm_address",
        name: "Owner address proof",
        required: true,
      },
    ]);
  }
  if (scope === "farm") {
    if (!req.query.farmTypeId)
      return res.status(400).json({
        message: "farmTypeId is required for farm document requirements",
      });
    filter.farmType = req.query.farmTypeId;
  } else filter.farmType = null;
  res.json({
    requirements: await DocumentRequirement.find(filter)
      .sort({ required: -1, name: 1 })
      .select(
        "scope farmType key name description required allowedMimeTypes maxFileSizeBytes",
      )
      .lean(),
  });
};

export const listDocumentRequirements = async (req, res) => {
  const filter = {};
  if (["kyc", "farm"].includes(req.query.scope)) filter.scope = req.query.scope;
  res.json({
    requirements: await DocumentRequirement.find(filter)
      .populate("farmType", "key name")
      .sort({ scope: 1, name: 1 })
      .lean(),
  });
};

export const saveDocumentRequirement = async (req, res) => {
  const {
    scope,
    farmTypeId = null,
    key,
    name,
    description = "",
    required = false,
    allowedMimeTypes,
    maxFileSizeBytes = 2097152,
    active = true,
  } = req.body;
  if (
    !["kyc", "farm"].includes(scope) ||
    !/^[a-z0-9_-]{2,60}$/.test(String(key || "")) ||
    !String(name || "").trim() ||
    (scope === "farm" && !farmTypeId)
  )
    return res.status(400).json({
      message:
        "Provide a valid scope, key, name, and farm type for farm documents",
    });
  if (scope === "farm" && !(await FarmType.exists({ _id: farmTypeId })))
    return res.status(400).json({ message: "Farm type not found" });
  const mimeTypes = Array.isArray(allowedMimeTypes)
    ? [...new Set(allowedMimeTypes)]
    : ["application/pdf", "image/jpeg", "image/png", "image/webp"];
  if (
    !mimeTypes.length ||
    mimeTypes.some(
      (mime) =>
        !["application/pdf", "image/jpeg", "image/png", "image/webp"].includes(
          mime,
        ),
    )
  )
    return res
      .status(400)
      .json({ message: "Allowed files must be PDF, JPEG, PNG, or WEBP" });
  const size = Number(maxFileSizeBytes);
  if (!Number.isInteger(size) || size < 1 || size > 16 * 1024 * 1024)
    return res
      .status(400)
      .json({ message: "Maximum file size must be between 1 byte and 16 MB" });
  const requirement = await DocumentRequirement.findOneAndUpdate(
    { scope, farmType: scope === "farm" ? farmTypeId : null, key },
    {
      $set: {
        name: String(name).trim(),
        description: String(description).trim(),
        required: Boolean(required),
        allowedMimeTypes: mimeTypes,
        maxFileSizeBytes: size,
        active: Boolean(active),
      },
      $setOnInsert: {
        scope,
        farmType: scope === "farm" ? farmTypeId : null,
        key,
      },
    },
    { upsert: true, new: true, runValidators: true },
  ).populate("farmType", "key name");
  res.status(200).json({ requirement });
};

export const selectFarmType = async (req, res) => {
  const farmType = await FarmType.findOne({
    _id: req.body.farmTypeId,
    active: true,
  });
  if (!farmType)
    return res.status(404).json({ message: "Choose an available farm type" });
  const user = await User.findById(req.user.id).select(
    "firstName lastName role tenants",
  );
  if (!user || user.role === "admin")
    return res
      .status(403)
      .json({ message: "Farm type selection is for farm owners" });
  let tenant = user.tenants?.length
    ? await Tenant.findOne({ _id: user.tenants[0], owner: user._id })
    : null;
  if (tenant)
    return res.status(409).json({
      message: "A tenant has already been created for this account",
      tenant,
    });
  tenant = await Tenant.create({
    name: `${user.firstName} ${user.lastName}`.trim(),
    owner: user._id,
    members: [{ user: user._id, role: "owner" }],
    selectedFarmType: farmType._id,
  });
  user.tenants = [...(user.tenants || []), tenant._id];
  user.onboardingStatus = "kyc";
  await user.save();
  res.status(201).json({
    tenant: {
      id: tenant._id,
      name: tenant.name,
      status: tenant.status,
      farmType: { id: farmType._id, key: farmType.key, name: farmType.name },
    },
    onboardingStatus: user.onboardingStatus,
  });
};

export const getMyApplication = async (req, res) => {
  const application = await FarmApplication.findOne({
    owner: req.user.id,
  }).lean();
  const user = await User.findById(req.user.id).select("tenants").lean();
  const tenant = user?.tenants?.length
    ? await Tenant.findById(user.tenants[0])
        .populate("selectedFarmType", "key name")
        .lean()
    : null;
  res.json({
    application,
    tenant: tenant
      ? { id: tenant._id, name: tenant.name, farmType: tenant.selectedFarmType }
      : null,
  });
};

const withoutKycFileData = (application) => {
  if (!application) return application;
  const result =
    typeof application.toObject === "function"
      ? application.toObject()
      : application;
  return {
    ...result,
    kycDocuments: (result.kycDocuments || []).map(
      ({ data, ...document }) => document,
    ),
    documents: (result.documents || []).map(
      ({ data, ...document }) => document,
    ),
  };
};

const validKycDocuments = (kycDocuments, requirements) => {
  if (
    !Array.isArray(kycDocuments) ||
    !kycDocuments.length ||
    kycDocuments.length > requirements.length
  )
    return false;
  const configs = new Map(requirements.map((item) => [item.key, item]));
  const uploaded = new Set();
  for (const document of kycDocuments) {
    const config = configs.get(document?.type);
    if (
      !config ||
      uploaded.has(document.type) ||
      !document.fileName?.trim() ||
      !config.allowedMimeTypes.includes(document.mimeType)
    )
      return false;
    const encoded = String(document.data || "").match(
      /^data:[^;]+;base64,([A-Za-z0-9+/=]+)$/,
    )?.[1];
    if (
      !encoded ||
      Buffer.byteLength(encoded, "base64") > config.maxFileSizeBytes
    )
      return false;
    uploaded.add(document.type);
  }
  return requirements
    .filter((item) => item.required)
    .every((item) => uploaded.has(item.key));
};

export const submitKyc = async (req, res) => {
  const user = await User.findById(req.user.id).select("teamAccount role");
  if (user?.teamAccount || user?.role === "manager")
    return res
      .status(403)
      .json({ message: "Team accounts do not need owner KYC" });
  const { kycDocuments, ownerKycDetails = {} } = req.body;
  const requiredOwnerFields = [
    "fullName",
    "dateOfBirth",
    "mobileNumber",
    "email",
    "address",
    "state",
    "district",
    "city",
    "pinCode",
  ];
  if (
    requiredOwnerFields.some(
      (key) => !String(ownerKycDetails[key] || "").trim(),
    ) ||
    !/^\S+@\S+\.\S+$/.test(ownerKycDetails.email)
  )
    return res.status(400).json({
      message:
        "Complete all owner identity and contact fields with a valid email",
    });
  const requirements = await DocumentRequirement.find({
    scope: "kyc",
    farmType: null,
    active: true,
  }).lean();
  if (!validKycDocuments(kycDocuments, requirements))
    return res.status(400).json({
      message:
        "Complete every required KYC document. Uploaded files must match the configured file types and sizes.",
    });
  const previous = await FarmApplication.findOne({ owner: req.user.id });
  if (previous?.status === "approved")
    return res.status(409).json({ message: "This farm is already approved" });
  const application = await FarmApplication.findOneAndUpdate(
    { owner: req.user.id },
    {
      $set: {
        kycDocuments: kycDocuments.map((document) => ({
          ...document,
          status: "pending",
          rejectionReason: "",
          reviewer: null,
          reviewedAt: null,
        })),
        ownerKycDetails,
        kycStatus: "pending",
        reviewNote: "",
        reviewedBy: null,
        reviewedAt: null,
      },
      $setOnInsert: { owner: req.user.id, status: "not_submitted" },
    },
    { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true },
  );
  await User.findByIdAndUpdate(req.user.id, { kycStatus: "pending" });
  res.status(201).json({
    application: withoutKycFileData(application),
    message: "KYC documents sent to the superadmin for review",
  });
};

export const submitApplication = async (req, res) => {
  const {
    farmName,
    farmType,
    address,
    phone,
    animalCount,
    registrationNumber = "",
    documents = [],
    description = "",
    state = "",
    district = "",
    city = "",
    pinCode = "",
    farmEmail = "",
    landArea = 0,
    ownershipType = "",
    establishedAt,
    capacity = 0,
    operationalFields = {},
  } = req.body;
  const user = await User.findById(req.user.id).select(
    "kycStatus teamAccount role",
  );
  if (user?.teamAccount || user?.role === "manager")
    return res
      .status(403)
      .json({ message: "Team accounts do not submit farm-owner applications" });
  if (user?.kycStatus !== "approved")
    return res.status(403).json({
      message:
        "Superadmin KYC approval is required before submitting farm details",
    });
  const owner = await User.findById(req.user.id).select("tenants").lean();
  const tenant = owner?.tenants?.length
    ? await Tenant.findById(owner.tenants[0])
        .populate("selectedFarmType", "name")
        .lean()
    : null;
  if (tenant && tenant.selectedFarmType?.name !== farmType)
    return res
      .status(403)
      .json({ message: "Farm type must match your selected workspace type" });
  if (
    !farmName?.trim() ||
    !farmType?.trim() ||
    !address?.trim() ||
    !phone?.trim() ||
    !Number.isFinite(Number(animalCount))
  ) {
    return res
      .status(400)
      .json({ message: "Complete the farm details before submitting" });
  }
  if (!Array.isArray(documents) || documents.length > 20)
    return res.status(400).json({ message: "Invalid farm document list" });
  const farmTypeRecord = tenant
    ? tenant.selectedFarmType
    : await FarmType.findOne({ name: farmType }).lean();
  const farmRequirements = farmTypeRecord
    ? await DocumentRequirement.find({
        scope: "farm",
        farmType: farmTypeRecord._id,
        active: true,
      }).lean()
    : [];
  const configuredNames = new Map(
    farmRequirements.map((item) => [item.name, item]),
  );
  const docNames = new Set();
  for (const document of documents) {
    const config = configuredNames.get(document?.name);
    const dataUrl = String(document?.data || "").match(
      /^data:(application\/pdf|image\/(jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/,
    );
    const encoded = dataUrl?.[3];
    const validLegacyDoc =
      farmRequirements.length === 0 &&
      dataUrl &&
      dataUrl[1] === document.mimeType &&
      encoded &&
      Buffer.byteLength(encoded, "base64") <= 2 * 1024 * 1024;
    if (
      docNames.has(document?.name) ||
      !document?.fileName?.trim() ||
      (config
        ? !config.allowedMimeTypes.includes(document.mimeType) ||
          !encoded ||
          Buffer.byteLength(encoded, "base64") > config.maxFileSizeBytes
        : !validLegacyDoc)
    )
      return res.status(400).json({
        message:
          "A farm document does not match the configured document requirements",
      });
    docNames.add(document.name);
  }
  if (
    farmRequirements.some((item) => item.required && !docNames.has(item.name))
  )
    return res.status(400).json({
      message: "Upload every required farm document before submitting",
    });
  const previous = await FarmApplication.findOne({ owner: req.user.id });
  if (previous?.status === "approved")
    return res.status(409).json({ message: "This farm is already approved" });
  const application = await FarmApplication.findOneAndUpdate(
    { owner: req.user.id },
    {
      $set: {
        farmName: farmName.trim(),
        farmType: farmType.trim(),
        description: String(description).trim(),
        state: String(state).trim(),
        district: String(district).trim(),
        city: String(city).trim(),
        pinCode: String(pinCode).trim(),
        address: address.trim(),
        phone: phone.trim(),
        farmEmail: String(farmEmail).trim().toLowerCase(),
        landArea: Number(landArea) || 0,
        ownershipType: String(ownershipType).trim(),
        establishedAt: establishedAt || null,
        capacity: Number(capacity) || 0,
        operationalFields,
        ...(tenant?._id ? { tenant: tenant._id } : {}),
        animalCount: Number(animalCount),
        registrationNumber: String(registrationNumber).trim(),
        documents: documents.map((document) => ({
          ...document,
          status: "pending",
          rejectionReason: "",
          reviewer: null,
          reviewedAt: null,
        })),
        status: "pending",
        reviewNote: "",
        reviewedBy: null,
        reviewedAt: null,
      },
      $setOnInsert: { owner: req.user.id },
    },
    { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true },
  );
  await User.findByIdAndUpdate(req.user.id, { applicationStatus: "pending" });
  res.status(201).json({
    application: withoutKycFileData(application),
    message: "Farm application sent for superadmin review",
  });
};

export const listApplications = async (req, res) => {
  const applications = await FarmApplication.find()
    .populate("owner", "firstName lastName email")
    .populate("verificationHistory.reviewer", "firstName lastName email")
    .sort({ createdAt: -1 })
    .select("-kycDocuments.data -documents.data")
    .lean();
  res.json({ applications });
};

export const reviewApplication = async (req, res) => {
  const { decision, reviewNote = "" } = req.body;
  if (!["approved", "rejected", "correction_required"].includes(decision))
    return res
      .status(400)
      .json({ message: "Choose approve, reject, or request corrections" });
  const application = await FarmApplication.findById(req.params.id);
  if (!application)
    return res.status(404).json({ message: "Application not found" });
  if (application.kycStatus !== "approved")
    return res
      .status(409)
      .json({ message: "Approve owner KYC before reviewing farm details" });
  const selectedFarmType =
    decision === "approved"
      ? await FarmType.findOne({
          $or: [
            { name: application.farmType },
            {
              key: application.farmType
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, "-"),
            },
          ],
        })
      : null;
  if (decision === "approved" && !selectedFarmType)
    return res
      .status(409)
      .json({ message: "The submitted farm type is no longer available" });
  application.status = decision;
  application.reviewNote = String(reviewNote).trim();
  application.reviewedBy = req.user.id;
  application.reviewedAt = new Date();
  application.verificationHistory.push({
    stage: "farm",
    decision,
    note: String(reviewNote).trim(),
    reviewer: req.user.id,
  });
  await application.save();
  if (decision === "approved") {
    const owner = await User.findById(application.owner)
      .select("firstName lastName tenants")
      .lean();
    let tenant = owner?.tenants?.length
      ? await Tenant.findById(owner.tenants[0])
      : null;
    if (!tenant) {
      tenant = await Tenant.create({
        name: `${owner.firstName} ${owner.lastName}`.trim(),
        owner: application.owner,
        members: [{ user: application.owner, role: "owner" }],
        selectedFarmType: selectedFarmType._id,
      });
      await User.findByIdAndUpdate(application.owner, {
        $addToSet: { tenants: tenant._id },
        onboardingStatus: "subscription",
      });
    }
    const farm = await Farm.findOneAndUpdate(
      { application: application._id },
      {
        $setOnInsert: {
          application: application._id,
          tenant: tenant._id,
          owner: application.owner,
          farmType: selectedFarmType._id,
          name: application.farmName,
          description: application.description,
          address: application.address,
          state: application.state,
          district: application.district,
          city: application.city,
          pinCode: application.pinCode,
          contact: application.phone,
          email: application.farmEmail,
          landArea: application.landArea,
          ownershipType: application.ownershipType,
          establishedAt: application.establishedAt,
          capacity: application.capacity,
          operationalFields: application.operationalFields,
          status: "approved",
        },
      },
      { upsert: true, new: true, setDefaultsOnInsert: true },
    );
    await Tenant.findByIdAndUpdate(tenant._id, {
      $addToSet: { farms: farm._id },
    });
  }
  await User.findByIdAndUpdate(application.owner, {
    applicationStatus: decision,
  });
  res.json({ application: withoutKycFileData(application) });
};

export const reviewKyc = async (req, res) => {
  const { decision, reviewNote = "" } = req.body;
  if (
    !["approved", "rejected", "correction_required", "under_review"].includes(
      decision,
    )
  )
    return res
      .status(400)
      .json({ message: "Choose a valid KYC review status" });
  const application = await FarmApplication.findById(req.params.id);
  if (!application)
    return res.status(404).json({ message: "Application not found" });
  if (application.status === "approved")
    return res.status(409).json({ message: "This farm is already approved" });
  application.kycStatus = decision;
  application.reviewNote = String(reviewNote).trim();
  application.reviewedBy = req.user.id;
  application.reviewedAt = new Date();
  application.verificationHistory.push({
    stage: "kyc",
    decision,
    note: String(reviewNote).trim(),
    reviewer: req.user.id,
  });
  application.kycDocuments.forEach((document) => {
    document.status =
      decision === "approved"
        ? "approved"
        : decision === "correction_required" || decision === "rejected"
          ? "correction_required"
          : "pending";
    document.rejectionReason =
      decision === "approved" || decision === "under_review"
        ? ""
        : String(reviewNote).trim();
    document.reviewer = req.user.id;
    document.reviewedAt = new Date();
  });
  await application.save();
  await User.findByIdAndUpdate(application.owner, {
    kycStatus: decision === "under_review" ? "pending" : decision,
  });
  res.json({
    application: withoutKycFileData(application),
    message: `KYC ${decision}`,
  });
};

export const reviewApplicationDocument = async (req, res) => {
  const { stage, decision, reason = "" } = req.body;
  const field =
    stage === "kyc" ? "kycDocuments" : stage === "farm" ? "documents" : null;
  if (
    !field ||
    !["approved", "rejected", "correction_required"].includes(decision)
  )
    return res
      .status(400)
      .json({ message: "Choose a document stage and valid decision" });
  const application = await FarmApplication.findById(req.params.id);
  const document = application?.[field]?.[Number(req.params.index)];
  if (!document) return res.status(404).json({ message: "Document not found" });
  document.status = decision;
  document.rejectionReason =
    decision === "approved" ? "" : String(reason).trim();
  document.reviewer = req.user.id;
  document.reviewedAt = new Date();
  application.verificationHistory.push({
    stage: `${stage}_document`,
    decision,
    note: document.rejectionReason,
    reviewer: req.user.id,
    documentIndex: Number(req.params.index),
  });
  if (stage === "kyc" && decision !== "approved")
    application.kycStatus = "correction_required";
  if (stage === "farm" && decision !== "approved")
    application.status = "correction_required";
  await application.save();
  if (stage === "kyc" && decision !== "approved")
    await User.findByIdAndUpdate(application.owner, {
      kycStatus: "correction_required",
    });
  if (stage === "farm" && decision !== "approved")
    await User.findByIdAndUpdate(application.owner, {
      applicationStatus: "correction_required",
    });
  res.json({ application: withoutKycFileData(application) });
};

export const downloadKycDocument = async (req, res) => {
  const application = await FarmApplication.findById(req.params.id).select(
    "kycDocuments",
  );
  const index = Number(req.params.index);
  const document = application?.kycDocuments?.[index];
  if (!document)
    return res.status(404).json({ message: "KYC document not found" });
  const [metadata, encoded] = String(document.data).split(",");
  const mimeType = metadata?.match(
    /^data:(application\/pdf|image\/(jpeg|png|webp));base64$/,
  )?.[1];
  if (!mimeType || !encoded)
    return res.status(404).json({ message: "KYC document is unavailable" });
  const safeName = String(document.fileName).replace(/[\\/\r\n\"]+/g, "_");
  res.setHeader("Content-Type", mimeType);
  res.setHeader("Content-Disposition", `attachment; filename="${safeName}"`);
  res.setHeader("Cache-Control", "private, no-store");
  res.send(Buffer.from(encoded, "base64"));
};

export const downloadFarmDocument = async (req, res) => {
  const application = await FarmApplication.findById(req.params.id).select(
    "documents",
  );
  const index = Number(req.params.index);
  const document = application?.documents?.[index];
  if (!document?.data)
    return res
      .status(404)
      .json({ message: "Uploaded farm document not found" });
  const [metadata, encoded] = String(document.data).split(",");
  const mimeType = metadata?.match(
    /^data:(application\/pdf|image\/(jpeg|png|webp));base64$/,
  )?.[1];
  if (!mimeType || !encoded)
    return res.status(404).json({ message: "Farm document is unavailable" });
  const safeName = String(document.fileName).replace(/[\\/\r\n\"]+/g, "_");
  res.setHeader("Content-Type", mimeType);
  res.setHeader("Content-Disposition", `attachment; filename="${safeName}"`);
  res.setHeader("Cache-Control", "private, no-store");
  res.send(Buffer.from(encoded, "base64"));
};
