import React, { useState, useEffect } from 'react';
import { TrendingUp, Package, DollarSign, ShoppingCart } from 'lucide-react';

const AnalyticsPage = () => {
  const [salesData, setSalesData] = useState(null);
  const [topProducts, setTopProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // URL de tu servicio en OpenShift via API Gateway
  const ANALYTICS_API = import.meta.env.VITE_API_URL + '/analytics';
  
  useEffect(() => {
    fetchAnalytics();
  }, []);
  
  const fetchAnalytics = async () => {
    try {
      // Obtener resumen de ventas
      const salesResponse = await fetch(`${ANALYTICS_API}/sales/summary`);
      const sales = await salesResponse.json();
      setSalesData(sales);
      
      // Obtener top productos
      const productsResponse = await fetch(`${ANALYTICS_API}/products/top`);
      const products = await productsResponse.json();
      setTopProducts(products.products || []);
      
    } catch (error) {
      console.error('Error fetching analytics:', error);
    } finally {
      setLoading(false);
    }
  };
  
  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
      </div>
    );
  }
  
  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">Dashboard de Analytics</h1>
      
      {/* Cards de resumen */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm">Ventas Totales</p>
              <p className="text-2xl font-bold">${salesData?.total_sales || 0}</p>
            </div>
            <DollarSign className="text-green-500" size={32} />
          </div>
        </div>
        
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm">Órdenes Totales</p>
              <p className="text-2xl font-bold">{salesData?.total_orders || 0}</p>
            </div>
            <ShoppingCart className="text-blue-500" size={32} />
          </div>
        </div>
        
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm">Ticket Promedio</p>
              <p className="text-2xl font-bold">
                ${salesData?.total_orders > 0 
                  ? Math.round(salesData.total_sales / salesData.total_orders)
                  : 0}
              </p>
            </div>
            <TrendingUp className="text-purple-500" size={32} />
          </div>
        </div>
      </div>
      
      {/* Top productos */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-bold mb-4">Top Productos Vendidos</h2>
        <div className="space-y-3">
          {topProducts.map((product, index) => (
            <div key={product._id} className="flex items-center justify-between p-3 bg-gray-50 rounded">
              <div className="flex items-center">
                <span className="text-2xl font-bold text-gray-400 mr-4">#{index + 1}</span>
                <div>
                  <p className="font-semibold">Producto ID: {product._id}</p>
                  <p className="text-sm text-gray-500">Vendidos: {product.total_sold} unidades</p>
                </div>
              </div>
              <p className="text-lg font-bold text-green-600">${product.revenue}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AnalyticsPage;