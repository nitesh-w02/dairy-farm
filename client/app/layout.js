
import { Bounce, ToastContainer } from "react-toastify";
import "./globals.css";


export const metadata = {
  title: "DairyDay | Dairy Farm Management",
  description: "Manage livestock, milk production, farm finances, employees, and reports in one dairy farm workspace.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        {children}
         <ToastContainer 
          position="top-right"
          autoClose={3000}
          hideProgressBar={false}
          newestOnTop
          closeOnClick
          pauseOnHover
          draggable
          transition={Bounce}
          />
      </body>
    </html>
  );
}
