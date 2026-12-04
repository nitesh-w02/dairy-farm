
import { Bounce, ToastContainer } from "react-toastify";
import "./globals.css";


export const metadata = {
  title: "DairyDay",
  description: "DairyDay a Dairy Farm Management System",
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
