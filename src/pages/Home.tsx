import type { Product } from '../config';
import Hero from '../sections/Hero';
import SubHero from '../sections/SubHero';
import VideoSection from '../sections/VideoSection';
import Products from '../sections/Products';
import DecorationProducts from '../sections/DecorationProducts';
import AirDiffuserProducts from '../sections/AirDiffuserProducts';
import Features from '../sections/Features';
import Blog from '../sections/Blog';
import FAQ from '../sections/FAQ';
import About from '../sections/About';
import Contact from '../sections/Contact';

const Home = ({ onAddToCart }: { onAddToCart: (product: Product) => void }) => (
  <>
    <Hero />
    <SubHero />
    <VideoSection />
    <Products onAddToCart={onAddToCart} />
    <DecorationProducts onAddToCart={onAddToCart} />
    <AirDiffuserProducts onAddToCart={onAddToCart} />
    <Features />
    <Blog />
    <FAQ />
    <About />
    <Contact />
  </>
);

export default Home;
