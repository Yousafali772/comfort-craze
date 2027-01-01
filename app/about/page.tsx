'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { Award, Users, Clock, Shield, ChevronRight, ArrowRight, Star } from 'lucide-react';

const fadeInUp = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0 },
};

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1 },
  },
};

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-background">
      <section className="relative py-20 md:py-32 bg-primary text-white overflow-hidden">
        <div className="absolute inset-0">
          <img
            src="https://images.pexels.com/photos/1866145/pexels-photo-1866145.jpeg?auto=compress&cs=tinysrgb&w=1200"
            alt="Craftsmanship"
            className="w-full h-full object-cover opacity-30"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-primary via-primary/90 to-primary/80" />
        </div>
        <div className="container-luxury relative z-10">
          <motion.div
            initial="hidden"
            animate="visible"
            variants={staggerContainer}
            className="max-w-2xl"
          >
            <motion.span variants={fadeInUp} className="text-accent font-medium uppercase tracking-wider text-sm">
              Our Story
            </motion.span>
            <motion.h1 variants={fadeInUp} className="text-4xl md:text-5xl lg:text-6xl font-playfair font-bold mt-4">
              Crafting Luxury Since 1985
            </motion.h1>
            <motion.p variants={fadeInUp} className="text-white/80 text-lg mt-6">
              For nearly four decades, Comfort Craze has been at the forefront of luxury sofa craftsmanship.
              Every piece we create is a testament to our unwavering commitment to quality, comfort, and design excellence.
            </motion.p>
          </motion.div>
        </div>
      </section>

      <section className="section-padding">
        <div className="container-luxury">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={staggerContainer}
            >
              <motion.span variants={fadeInUp} className="text-accent font-medium uppercase tracking-wider text-sm">
                Our Heritage
              </motion.span>
              <motion.h2 variants={fadeInUp} className="heading-lg mt-4">
                A Legacy of Excellence
              </motion.h2>
              <motion.p variants={fadeInUp} className="text-body mt-6">
                Founded in 1985 by master craftsman Ahmed Khan, Comfort Craze began as a small workshop
                in Lahore with a simple vision: to create the most comfortable, beautiful sofas in Pakistan.
              </motion.p>
              <motion.p variants={fadeInUp} className="text-body mt-4">
                Today, we&apos;ve grown into Pakistan&apos;s premier luxury sofa manufacturer, but our commitment
                to artisanal craftsmanship remains unchanged. Each sofa is still handcrafted by skilled
                artisans using time-honored techniques passed down through generations.
              </motion.p>
              <motion.div variants={fadeInUp} className="mt-8">
                <Link href="/shop" className="btn-primary">
                  Explore Our Collection
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Link>
              </motion.div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="grid grid-cols-2 gap-4"
            >
              <img
                src="https://images.pexels.com/photos/1571460/pexels-photo-1571460.jpeg?auto=compress&cs=tinysrgb&w=600"
                alt="Crafting"
                className="rounded-2xl aspect-[3/4] object-cover"
              />
              <img
                src="https://images.pexels.com/photos/1643383/pexels-photo-1643383.jpeg?auto=compress&cs=tinysrgb&w=600"
                alt="Detail"
                className="rounded-2xl aspect-[3/4] object-cover mt-8"
              />
            </motion.div>
          </div>
        </div>
      </section>

      <section id="process" className="section-padding bg-gradient-to-b from-white to-background">
        <div className="container-luxury">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={staggerContainer}
            className="text-center mb-16"
          >
            <motion.span variants={fadeInUp} className="text-accent font-medium uppercase tracking-wider text-sm">
              Our Process
            </motion.span>
            <motion.h2 variants={fadeInUp} className="heading-lg mt-4">
              From Workshop to Your Home
            </motion.h2>
          </motion.div>

          <div className="grid md:grid-cols-4 gap-8">
            {[
              { step: 1, title: 'Design', desc: 'Every piece begins with a vision, translated into detailed specifications' },
              { step: 2, title: 'Material Selection', desc: 'Premium hardwoods, luxury fabrics, and high-density foams' },
              { step: 3, title: 'Craftsmanship', desc: 'Hand-assembled by skilled artisans with decades of experience' },
              { step: 4, title: 'Delivery', desc: 'White-glove installation at your doorstep' },
            ].map((item, index) => (
              <motion.div
                key={item.step}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeInUp}
                transition={{ delay: index * 0.1 }}
                className="text-center"
              >
                <div className="w-16 h-16 bg-accent rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl font-playfair font-bold text-primary">{item.step}</span>
                </div>
                <h3 className="font-semibold text-primary mb-2">{item.title}</h3>
                <p className="text-sm text-text-light">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="section-padding bg-primary text-white">
        <div className="container-luxury">
          <div className="grid md:grid-cols-4 gap-8 text-center">
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={fadeInUp}
            >
              <p className="text-5xl font-playfair font-bold text-accent">10-Year</p>
              <p className="text-white/70 mt-2">Warranty</p>
            </motion.div>
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={fadeInUp}
              transition={{ delay: 0.1 }}
            >
              <p className="text-5xl font-playfair font-bold text-accent">Custom</p>
              <p className="text-white/70 mt-2">Sizes &amp; Fabrics</p>
            </motion.div>
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={fadeInUp}
              transition={{ delay: 0.2 }}
            >
              <p className="text-5xl font-playfair font-bold text-accent">Made</p>
              <p className="text-white/70 mt-2">To Order</p>
            </motion.div>
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={fadeInUp}
              transition={{ delay: 0.3 }}
            >
              <p className="text-5xl font-playfair font-bold text-accent">Pakistan</p>
              <p className="text-white/70 mt-2">Wide Delivery</p>
            </motion.div>
          </div>
        </div>
      </section>

      <section className="section-padding">
        <div className="container-luxury">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={staggerContainer}
            className="text-center mb-16"
          >
            <motion.span variants={fadeInUp} className="text-accent font-medium uppercase tracking-wider text-sm">
              Why Us
            </motion.span>
            <motion.h2 variants={fadeInUp} className="heading-lg mt-4">
              The Comfort Craze Difference
            </motion.h2>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: Award, title: 'Premium Materials', desc: 'Only the finest hardwoods, Italian leathers, and luxury fabrics' },
              { icon: Shield, title: '10 Year Warranty', desc: 'Complete peace of mind with our comprehensive warranty' },
              { icon: Clock, title: 'Made to Order', desc: 'Each piece crafted specifically for you' },
              { icon: Users, title: 'Expert Support', desc: 'Dedicated design consultants at your service' },
            ].map((item, index) => (
              <motion.div
                key={item.title}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeInUp}
                transition={{ delay: index * 0.1 }}
                className="card-luxury p-6"
              >
                <div className="w-14 h-14 bg-accent/20 rounded-xl flex items-center justify-center mb-4">
                  <item.icon className="w-7 h-7 text-primary" />
                </div>
                <h3 className="font-semibold text-primary mb-2">{item.title}</h3>
                <p className="text-sm text-text-light">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 bg-gradient-to-r from-accent/20 to-accent/10">
        <div className="container-luxury text-center">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="heading-md mb-6"
          >
            Experience Comfort Craze
          </motion.h2>
          <motion.p
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="text-body max-w-xl mx-auto mb-8"
          >
            Visit our showroom or explore our collection online to find your perfect sofa
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="flex flex-wrap justify-center gap-4"
          >
            <Link href="/shop" className="btn-primary">
              Shop Collection
              <ArrowRight className="w-5 h-5 ml-2" />
            </Link>
            <Link href="/contact" className="btn-secondary">
              Visit Showroom
            </Link>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
