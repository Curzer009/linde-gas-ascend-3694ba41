import Navbar from "@/components/Navbar";
import DashboardNav from "@/components/DashboardNav";
import ProductsSection from "@/components/ProductsSection";
import PricingBreakdown from "@/components/PricingBreakdown";
import Footer from "@/components/Footer";
import { useAuth } from "@/contexts/AuthContext";

const Products = () => {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-transparent">
      {user ? <DashboardNav /> : <Navbar />}
      <div className="pt-20">
        <ProductsSection />
        <PricingBreakdown />
      </div>
      {!user && <Footer />}
    </div>
  );
};

export default Products;
