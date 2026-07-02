'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ZoomIn } from 'lucide-react';

const galleryImages = [
  { id: 1, src: 'https://images.pexels.com/photos/1571460/pexels-photo-1571460.jpeg?auto=compress&cs=tinysrgb&w=1200', category: 'Living Room', caption: 'The Buckingham in a modern Lahore apartment' },
  { id: 2, src: 'https://images.pexels.com/photos/1866145/pexels-photo-1866145.jpeg?auto=compress&cs=tinysrgb&w=1200', category: 'Living Room', caption: 'Chesterfield elegance in a Karachi home' },
  { id: 3, src: 'https://images.pexels.com/photos/1643383/pexels-photo-1643383.jpeg?auto=compress&cs=tinysrgb&w=1200', category: 'Office', caption: 'Executive suite with Metropolitan sofas' },
  { id: 4, src: 'https://images.pexels.com/photos/2089698/pexels-photo-2089698.jpeg?auto=compress&cs=tinysrgb&w=1200', category: 'Living Room', caption: 'L-shape luxury in Islamabad villa' },
  { id: 5, src: 'https://images.pexels.com/photos/1571460/pexels-photo-1571460.jpeg?auto=compress&cs=tinysrgb&w=1200', category: 'Bedroom', caption: 'Cozy corner setup with custom loveseat' },
  { id: 6, src: 'https://images.pexels.com/photos/1866145/pexels-photo-1866145.jpeg?auto=compress&cs=tinysrgb&w=1200', category: 'Living Room', caption: 'Premium leather sectional showcase' },
  { id: 7, src: 'https://images.pexels.com/photos/1643383/pexels-photo-1643383.jpeg?auto=compress&cs=tinysrgb&w=1200', category: 'Office', caption: 'Boardroom elegance' },
  { id: 8, src: 'https://images.pexels.com/photos/2089698/pexels-photo-2089698.jpeg?auto=compress&cs=tinysrgb&w=1200', category: 'Living Room', caption: 'Contemporary design showcase' },
  { id: 9, src: 'https://images.pexels.com/photos/1571460/pexels-photo-1571460.jpeg?auto=compress&cs=tinysrgb&w=1200', category: 'Living Room', caption: 'Modern minimalist living space' },
  { id: 10, src: 'https://images.pexels.com/photos/1866145/pexels-photo-1866145.jpeg?auto=compress&cs=tinysrgb&w=1200', category: 'Lounge', caption: 'Hotel lobby installation' },
  { id: 11, src: 'https://images.pexels.com/photos/1643383/pexels-photo-1643383.jpeg?auto=compress&cs=tinysrgb&w=1200', category: 'Living Room', caption: 'Classic meets contemporary' },
  { id: 12, src: 'https://images.pexels.com/photos/2089698/pexels-photo-2089698.jpeg?auto=compress&cs=tinysrgb&w=1200', category: 'Lounge', caption: 'Premium waiting area design' },
];

const fadeInUp = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0 },
};

export default function GalleryPage() {
  const [selectedImage, setSelectedImage] = useState<number | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const categories = Array.from(new Set(galleryImages.map((img) => img.category)));
  const filteredImages = selectedCategory
    ? galleryImages.filter((img) => img.category === selectedCategory)
    : galleryImages;

  return (
    <div className="min-h-screen bg-background">
      <section className="py-20 bg-primary text-white">
        <div className="container-luxury text-center">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="heading-xl"
          >
            Our Work
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-white/70 mt-4 max-w-xl mx-auto"
          >
            Explore how our customers have styled Comfort Craze sofas in their spaces
          </motion.p>
        </div>
      </section>

      <section className="section-padding">
        <div className="container-luxury">
          <div className="flex flex-wrap justify-center gap-3 mb-8">
            <button
              onClick={() => setSelectedCategory(null)}
              className={`px-5 py-2 rounded-full text-sm font-medium transition-colors ${
                !selectedCategory ? 'bg-primary text-white' : 'bg-white text-text-light hover:bg-accent/10'
              }`}
            >
              All
            </button>
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`px-5 py-2 rounded-full text-sm font-medium transition-colors ${
                  selectedCategory === category
                    ? 'bg-primary text-white'
                    : 'bg-white text-text-light hover:bg-accent/10'
                }`}
              >
                {category}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {filteredImages.map((image, index) => (
              <motion.div
                key={image.id}
                initial="hidden"
                animate="visible"
                variants={fadeInUp}
                transition={{ delay: index * 0.05 }}
                className={`${index % 5 === 0 ? 'md:col-span-2 md:row-span-2' : ''}`}
              >
                <button
                  onClick={() => setSelectedImage(image.id)}
                  className="relative aspect-square w-full rounded-2xl overflow-hidden group"
                >
                  <img
                    src={image.src}
                    alt={image.caption}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-primary/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
                    <div className="absolute bottom-0 left-0 right-0 p-4">
                      <span className="text-accent text-xs uppercase tracking-wider">{image.category}</span>
                      <p className="text-white text-sm mt-1 line-clamp-2">{image.caption}</p>
                    </div>
                    <div className="absolute top-4 right-4">
                      <ZoomIn className="w-6 h-6 text-white" />
                    </div>
                  </div>
                </button>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <AnimatePresence>
        {selectedImage !== null && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4"
              onClick={() => setSelectedImage(null)}
            >
              <button
                onClick={() => setSelectedImage(null)}
                className="absolute top-4 right-4 w-12 h-12 bg-white/10 rounded-full flex items-center justify-center hover:bg-white/20 transition-colors"
              >
                <X className="w-6 h-6 text-white" />
              </button>
              <motion.img
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                src={galleryImages.find((img) => img.id === selectedImage)?.src}
                alt=""
                className="max-w-full max-h-[90vh] rounded-2xl"
                onClick={(e) => e.stopPropagation()}
              />
              <div className="absolute bottom-4 left-4 right-4 text-center text-white">
                <p className="text-sm text-white/70">
                  {galleryImages.find((img) => img.id === selectedImage)?.category}
                </p>
                <p className="mt-1">{galleryImages.find((img) => img.id === selectedImage)?.caption}</p>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
