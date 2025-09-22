'use client'
import { useEffect, useState } from 'react'
import { newsApi, productApi } from "@/lib/api";
import ProductSlider from '@/components/ProductSlider'
import NewsSlider from '@/components/NewsSlider'
import BannerCarousel from '@/components/BannerCarousel'

export default function Home() {
  const [products, setListProduct] = useState<{ data: any[] } | null>(null);
  const [news, setListNews] = useState<{ data: any[] } | null>(null);

  const getListProduct = async () => {
    try {
      const result = await productApi.getProduct();
      if (result) setListProduct(result.data);
    } catch (error) {
      console.error("Error fetching products:", error);
    }
  };

  const getListNews = async () => {
    try {
      const result = await newsApi.getNews();
      if (result) setListNews(result.data);
    } catch (error) {
      console.error("Error fetching news:", error);
    }
  };

  useEffect(() => {
    getListProduct();
    getListNews();
  }, []);



  return (
    <div className="min-h-screen">
      {/* Banner Carousel */}
      <BannerCarousel />

      {/* Products Sections */}
      {products?.data && (
        <>
          <ProductSlider products={products.data} title="Sản phẩm mới" />
          <div className="bg-gray-50">
            <ProductSlider products={products.data} title="Sản phẩm bán chạy" />
          </div>
        </>
      )}

      {/* News Section */}
      {news?.data && (
        <NewsSlider news={news.data} title="Tin tức mới nhất" />
      )}
    </div>
  );
}
