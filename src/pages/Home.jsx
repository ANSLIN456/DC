import React from 'react';

import HeroSection from '../components/home/HeroSection';
import FeaturedProducts from '../components/home/FeaturedProducts';
import BrandStory from '../components/home/BrandStory';

export default function Home({ onNavigate, onSelectProduct, storeSettings }) {
  return (
    <div className="glass-canvas min-h-screen text-white">

      {/* Section 1 */}
      <HeroSection
        onNavigate={onNavigate}
        storeSettings={storeSettings}
      />

      {/* Sections 2 and 3 */}
      <FeaturedProducts
        onNavigate={onNavigate}
        onSelectProduct={onSelectProduct}
        storeSettings={storeSettings}
      />

      {/* Section 4 */}
      <BrandStory
        onNavigate={onNavigate}
        storeSettings={storeSettings}
      />

    </div>
  );
}