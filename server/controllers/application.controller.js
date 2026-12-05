import FarmApplication from "../models/FarmApplication.js";
import User from "../models/User.js";

export const getMyApplication = async (req, res) => {
  const application = await FarmApplication.findOne({
    owner: req.user.id,
  }).lean();
  res.json({ application });
};

const withoutKycFileData = (application) => {
  if (!application) return application;
  const result = typeof application.toObject === "function" ? application.toObject() : application;
  return {
    ...result,
    kycDocuments: (result.kycDocuments || []).map(({ data, ...document }) => document),
    documents: (result.documents || []).map(({ data, ...document }) => document),
  };
};

const validKycDocuments = (kycDocuments) => {
  const allowedTypes = ["owner_identity", "farm_address", "business_registration", "bank_proof", "owner_photo", "other"];
  const dataUrl = /^data:(application\/pdf|image\/(jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/;
  return Array.isArray(kycDocuments) && kycDocuments.length >= 2 && kycDocuments.length <= 5 &&
    kycDocuments.some((document) => document?.type === "owner_identity" && document.data) &&
    kycDocuments.some((document) => document?.type === "farm_address" && document.data) &&
    kycDocuments.every((document) => {
      if (!document || !allowedTypes.includes(document.type) || !document.fileName?.trim() || !document.mimeType || !dataUrl.test(document.data || "")) return false;
      return Buffer.byteLength(document.data.split(",")[1], "base64") <= 2 * 1024 * 1024;
    });
};

export const submitKyc = async (req, res) => {
  const user = await User.findById(req.user.id).select("teamAccount role");
  if (user?.teamAccount || user?.role === "manager") return res.status(403).json({ message: "Team accounts do not need owner KYC" });
  const { kycDocuments } = req.body;
  if (!validKycDocuments(kycDocuments)) return res.status(400).json({ message: "Upload at least two KYC files: owner identity proof and farm address proof. Each file must be a PDF or image under 2 MB." });
  const previous = await FarmApplication.findOne({ owner: req.user.id });
  if (previous?.status === "approved") return res.status(409).json({ message: "This farm is already approved" });
  const application = await FarmApplication.findOneAndUpdate(
    { owner: req.user.id },
    { $set: { kycDocuments, kycStatus: "pending", reviewNote: "", reviewedBy: null, reviewedAt: null }, $setOnInsert: { owner: req.user.id, status: "not_submitted" } },
    { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true },
  );
  await User.findByIdAndUpdate(req.user.id, { kycStatus: "pending" });
  res.status(201).json({ application: withoutKycFileData(application), message: "KYC documents sent to the superadmin for review" });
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
  } = req.body;
  const user = await User.findById(req.user.id).select("kycStatus teamAccount role");
  if (user?.teamAccount || user?.role === "manager") return res.status(403).json({ message: "Team accounts do not submit farm-owner applications" });
  if (user?.kycStatus !== "approved") return res.status(403).json({ message: "Superadmin KYC approval is required before submitting farm details" });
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
  if (
    !Array.isArray(documents) ||
    documents.length === 0 ||
    documents.length > 7 ||
    documents.some((document = {}) => {
      if (!document || !document.name?.trim()) return true;
      const dataUrl = /^data:(application\/pdf|image\/(jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/;
      return !document.fileName?.trim() || !document.mimeType || !dataUrl.test(document.data || "") || Buffer.byteLength(document.data.split(",")[1], "base64") > 2 * 1024 * 1024;
    })
  ) {
    return res
      .status(400)
      .json({
        message:
          "Add at least one supporting document with its secure file link",
      });
  }
  const previous = await FarmApplication.findOne({ owner: req.user.id });
  if (previous?.status === "approved")
    return res.status(409).json({ message: "This farm is already approved" });
  const application = await FarmApplication.findOneAndUpdate(
    { owner: req.user.id },
    {
      $set: {
        farmName: farmName.trim(),
        farmType: farmType.trim(),
        address: address.trim(),
        phone: phone.trim(),
        animalCount: Number(animalCount),
        registrationNumber: String(registrationNumber).trim(),
        documents,
        status: "pending",
        reviewNote: "",
        reviewedBy: null,
        reviewedAt: null,
      },
    },
    { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true },
  );
  await User.findByIdAndUpdate(req.user.id, { applicationStatus: "pending" });
  res.status(201).json({ application: withoutKycFileData(application), message: "Farm application sent for superadmin review" });
};

export const listApplications = async (req, res) => {
  const applications = await FarmApplication.find()
    .populate("owner", "firstName lastName email")
    .sort({ createdAt: -1 })
    .select("-kycDocuments.data -documents.data")
    .lean();
  res.json({ applications });
};

export const reviewApplication = async (req, res) => {
  const { decision, reviewNote = "" } = req.body;
  if (!["approved", "rejected"].includes(decision))
    return res.status(400).json({ message: "Choose approve or reject" });
  const application = await FarmApplication.findById(req.params.id);
  if (!application)
    return res.status(404).json({ message: "Application not found" });
  if (application.kycStatus !== "approved") return res.status(409).json({ message: "Approve owner KYC before reviewing farm details" });
  application.status = decision;
  application.reviewNote = String(reviewNote).trim();
  application.reviewedBy = req.user.id;
  application.reviewedAt = new Date();
  await application.save();
  await User.findByIdAndUpdate(application.owner, {
    applicationStatus: decision,
  });
  res.json({ application: withoutKycFileData(application) });
};

export const reviewKyc = async (req, res) => {
  const { decision, reviewNote = "" } = req.body;
  if (!["approved", "rejected"].includes(decision)) return res.status(400).json({ message: "Choose approve or reject" });
  const application = await FarmApplication.findById(req.params.id);
  if (!application) return res.status(404).json({ message: "Application not found" });
  if (application.status === "approved") return res.status(409).json({ message: "This farm is already approved" });
  application.kycStatus = decision;
  application.reviewNote = String(reviewNote).trim();
  application.reviewedBy = req.user.id;
  application.reviewedAt = new Date();
  await application.save();
  await User.findByIdAndUpdate(application.owner, { kycStatus: decision });
  res.json({ application: withoutKycFileData(application), message: `KYC ${decision}` });
};

export const downloadKycDocument = async (req, res) => {
  const application = await FarmApplication.findById(req.params.id).select("kycDocuments");
  const index = Number(req.params.index);
  const document = application?.kycDocuments?.[index];
  if (!document) return res.status(404).json({ message: "KYC document not found" });
  const [metadata, encoded] = String(document.data).split(",");
  const mimeType = metadata?.match(/^data:(application\/pdf|image\/(jpeg|png|webp));base64$/)?.[1];
  if (!mimeType || !encoded) return res.status(404).json({ message: "KYC document is unavailable" });
  const safeName = String(document.fileName).replace(/[\\/\r\n\"]+/g, "_");
  res.setHeader("Content-Type", mimeType);
  res.setHeader("Content-Disposition", `attachment; filename="${safeName}"`);
  res.setHeader("Cache-Control", "private, no-store");
  res.send(Buffer.from(encoded, "base64"));
};

export const downloadFarmDocument = async (req, res) => {
  const application = await FarmApplication.findById(req.params.id).select("documents");
  const index = Number(req.params.index);
  const document = application?.documents?.[index];
  if (!document?.data) return res.status(404).json({ message: "Uploaded farm document not found" });
  const [metadata, encoded] = String(document.data).split(",");
  const mimeType = metadata?.match(/^data:(application\/pdf|image\/(jpeg|png|webp));base64$/)?.[1];
  if (!mimeType || !encoded) return res.status(404).json({ message: "Farm document is unavailable" });
  const safeName = String(document.fileName).replace(/[\\/\r\n\"]+/g, "_");
  res.setHeader("Content-Type", mimeType);
  res.setHeader("Content-Disposition", `attachment; filename="${safeName}"`);
  res.setHeader("Cache-Control", "private, no-store");
  res.send(Buffer.from(encoded, "base64"));
};
