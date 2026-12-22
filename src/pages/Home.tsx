import { About } from "../components/ulb/About";
import { Contact } from "../components/ulb/Contact";
import { Hero } from "../components/ulb/Hero";
import { Marketplace } from "../components/ulb/Marketplace";
import { Portfolio } from "../components/ulb/Portfolio";
import { Services } from "../components/ulb/Services";
import { Stats } from "../components/ulb/Stats";
import { Testimonials } from "../components/ulb/Testimonials";

export function Home() {
  return (
    <>
      <Hero />
      <About />
      <Services />
      <Marketplace />
      <Portfolio />
      <Stats />
      <Testimonials />
      <Contact />
    </>
  );
}
