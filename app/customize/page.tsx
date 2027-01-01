'use client';

import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ChevronRight,
  ChevronLeft,
  Check,
  Info,
  Plus,
  Minus,
  Upload,
  X,
  ShoppingBag,
  Calculator,
} from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import { useCart } from '@/hooks/use-cart';
import { toast } from 'sonner';
import { supabase } from '@/lib/supabase';

const STEPS = [
  { id: 'type', title: 'Sofa Type', description: 'Choose your style' },
  { id: 'size', title: 'Dimensions', description: 'Set your size' },
  { id: 'fabric', title: 'Fabric', description: 'Select material' },
  { id: 'color', title: 'Color', description: 'Pick your shade' },
  { id: 'foam', title: 'Foam', description: 'Comfort level' },
  { id: 'legs', title: 'Legs', description: 'Base style' },
  { id: 'stitching', title: 'Stitching', description: 'Detail style' },
  { id: 'cushion', title: 'Cushion', description: 'Pillow style' },
  { id: 'features', title: 'Features', description: 'Extra options' },
  { id: 'notes', title: 'Notes', description: 'Special requests' },
];

const SOFA_TYPES = [
  { id: 'l-shape', name: 'L Shape', minPrice: 280000, baseSeats: 5, image: 'https://images.pexels.com/photos/1571460/pexels-photo-1571460.jpeg?auto=compress&cs=tinysrgb&w=400' },
  { id: '3-seater', name: '3 Seater', minPrice: 160000, baseSeats: 3, image: 'https://images.pexels.com/photos/1866145/pexels-photo-1866145.jpeg?auto=compress&cs=tinysrgb&w=400' },
  { id: '2-seater', name: '2 Seater', minPrice: 120000, baseSeats: 2, image: 'https://images.pexels.com/photos/1643383/pexels-photo-1643383.jpeg?auto=compress&cs=tinysrgb&w=400' },
  { id: 'corner', name: 'Corner', minPrice: 200000, baseSeats: 4, image: 'https://images.pexels.com/photos/2089698/pexels-photo-2089698.jpeg?auto=compress&cs=tinysrgb&w=400' },
  { id: 'sectional', name: 'Sectional', minPrice: 350000, baseSeats: 6, image: 'https://images.pexels.com/photos/1571460/pexels-photo-1571460.jpeg?auto=compress&cs=tinysrgb&w=400' },
  { id: 'recliner', name: 'Recliner', minPrice: 180000, baseSeats: 2, image: 'https://images.pexels.com/photos/1866145/pexels-photo-1866145.jpeg?auto=compress&cs=tinysrgb&w=400' },
];

const FABRIC_TYPES = [
  { id: 'velvet', name: 'Velvet', priceMultiplier: 1.2, description: 'Luxurious, soft, premium feel' },
  { id: 'leather', name: 'Italian Leather', priceMultiplier: 1.5, description: 'Premium full-grain leather' },
  { id: 'linen', name: 'Linen', priceMultiplier: 1.1, description: 'Natural, breathable, elegant' },
  { id: 'cotton', name: 'Cotton Blend', priceMultiplier: 1.0, description: 'Durable, comfortable, versatile' },
  { id: 'boucle', name: 'Boucle', priceMultiplier: 1.3, description: 'Textured, contemporary look' },
  { id: 'performance', name: 'Performance Fabric', priceMultiplier: 1.25, description: 'Stain-resistant, pet-friendly' },
];

const COLORS = [
  { id: 'emerald', name: 'Emerald Green', hex: '#2D5A45' },
  { id: 'navy', name: 'Navy Blue', hex: '#1E3A5F' },
  { id: 'charcoal', name: 'Charcoal', hex: '#36454F' },
  { id: 'tan', name: 'Tan', hex: '#D2B48C' },
  { id: 'burgundy', name: 'Burgundy', hex: '#722F37' },
  { id: 'slate', name: 'Slate', hex: '#708090' },
  { id: 'ivory', name: 'Ivory', hex: '#FFFFF0' },
  { id: 'blush', name: 'Blush Pink', hex: '#DE5D83' },
  { id: 'sage', name: 'Sage', hex: '#9CAF88' },
  { id: 'mustard', name: 'Mustard', hex: '#FFDB58' },
  { id: 'teal', name: 'Teal', hex: '#008080' },
  { id: 'chocolate', name: 'Chocolate', hex: '#3D2314' },
  { id: 'graphite', name: 'Graphite', hex: '#383838' },
  { id: 'sand', name: 'Sand', hex: '#C2B280' },
  { id: 'terracotta', name: 'Terracotta', hex: '#E2725B' },
  { id: 'lavender', name: 'Lavender', hex: '#E6E6FA' },
  { id: 'olive', name: 'Olive', hex: '#808000' },
  { id: 'coral', name: 'Coral', hex: '#FF7F50' },
  { id: 'black', name: 'Black', hex: '#000000' },
  { id: 'white', name: 'White', hex: '#FFFFFF' },
];

const FOAM_TYPES = [
  { id: 'soft', name: 'Soft', priceMultiplier: 1.0, description: 'Plush, sink-in comfort' },
  { id: 'medium', name: 'Medium', priceMultiplier: 1.1, description: 'Balanced support and comfort' },
  { id: 'firm', name: 'Firm', priceMultiplier: 1.15, description: 'Strong support, less sinking' },
  { id: 'luxury', name: 'Luxury Memory', priceMultiplier: 1.4, description: 'Premium memory foam top layer' },
];

const LEG_TYPES = [
  { id: 'wood-natural', name: 'Natural Wood', price: 8000, description: 'Solid oak, natural finish' },
  { id: 'wood-dark', name: 'Dark Wood', price: 8000, description: 'Solid oak, dark walnut stain' },
  { id: 'steel-chrome', name: 'Chrome Steel', price: 12000, description: 'Modern, sleek metallic finish' },
  { id: 'steel-gold', name: 'Gold Steel', price: 18000, description: 'Luxury gold-plated finish' },
  { id: 'steel-black', name: 'Matte Black', price: 10000, description: 'Contemporary matte steel' },
  { id: 'hidden', name: 'Hidden Base', price: 15000, description: 'Floating effect, no visible legs' },
];

// const STITCHING_STYLES = [
//   { id: 'diamond', name: 'Diamond Tufting', price: 25000, description: 'Classic diamond button pattern' },
//   { id: 'classic', name: 'Classic', price: 0, description: 'Traditional straight stitching' },
//   { id: 'modern', name: 'Modern', price: 5000, description: 'Minimal, clean lines' },
//   { id: 'minimal', name: 'Minimal', price: 0, description: 'Almost invisible stitching' },
// ];

const CUSHION_STYLES = [
  { id: 'box', name: 'Box Edge', price: 0, description: 'Clean, structured shape' },
  { id: 'knife', name: 'Knife Edge', price: 5000, description: 'Angled, contemporary look' },
  { id: 'tufted', name: 'Tufted', price: 15000, description: 'Button-tufted, classic elegance' },
];

const EXTRA_FEATURES = [
  { id: 'storage', name: 'Storage Compartments', price: 25000, description: 'Hidden storage under seats' },
  { id: 'usb', name: 'USB Charging Ports', price: 8000, description: 'Built-in USB charging' },
  { id: 'cup-holder', name: 'Cup Holders', price: 6000, description: 'Integrated cup holders' },
  { id: 'recliner', name: 'Recliner Mechanism', price: 45000, description: 'Electric reclining seats' },
  { id: 'headrest', name: 'Adjustable Headrests', price: 18000, description: 'Height-adjustable headrests' },
  { id: 'led', name: 'LED Ambient Lighting', price: 12000, description: 'Under-couch LED strips' },
  { id: 'pillows', name: 'Extra Pillows (Set of 4)', price: 15000, description: 'Matching accent pillows' },
  { id: 'ottoman', name: 'Matching Ottoman', price: 35000, description: 'Coordinating footrest' },
];

export default function CustomizePage() {
  const router = useRouter();
  const { user } = useAuth();
  const { addItem } = useCart();

  const [currentStep, setCurrentStep] = useState(0);
  const [customization, setCustomization] = useState({
    type: null as string | null,
    dimensions: { width: 200, height: 85, depth: 90, unit: 'cm' as 'cm' | 'in' },
    fabric: null as string | null,
    color: null as string | null,
    foam: null as string | null,
    legs: null as string | null,
    stitching: null as string | null,
    cushion: null as string | null,
    features: [] as string[],
    notes: '',
    referenceImage: null as string | null,
  });

  const [uploading, setUploading] = useState(false);

  const calculatePrice = useMemo(() => {
    const sofaType = SOFA_TYPES.find((t) => t.id === customization.type);
    if (!sofaType) return 0;

    let price = sofaType.minPrice;

    const widthDiff = customization.dimensions.width - 200;
    price += widthDiff * 500;

    const fabric = FABRIC_TYPES.find((f) => f.id === customization.fabric);
    if (fabric) price *= fabric.priceMultiplier;

    const foam = FOAM_TYPES.find((f) => f.id === customization.foam);
    if (foam) price *= foam.priceMultiplier;

    const legs = LEG_TYPES.find((l) => l.id === customization.legs);
    if (legs) price += legs.price;

    // const stitching = STITCHING_STYLES.find((s) => s.id === customization.stitching);
    // if (stitching) price += stitching.price;

    const cushion = CUSHION_STYLES.find((c) => c.id === customization.cushion);
    if (cushion) price += cushion.price;

    customization.features.forEach((featureId) => {
      const feature = EXTRA_FEATURES.find((f) => f.id === featureId);
      if (feature) price += feature.price;
    });

    return Math.round(price);
  }, [customization]);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-PK', {
      style: 'currency',
      currency: 'PKR',
      maximumFractionDigits: 0,
    }).format(price);
  };

  const handleNext = () => {
    if (currentStep < STEPS.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrev = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleAddToCart = async () => {
    if (!user) {
      toast.error('Please login to add custom sofa to cart');
      router.push('/auth/login');
      return;
    }

    if (!customization.type) {
      toast.error('Please complete the customization');
      return;
    }

    const customProduct = {
      id: `custom-${Date.now()}`,
      name: `Custom ${SOFA_TYPES.find((t) => t.id === customization.type)?.name || 'Sofa'}`,
      slug: `custom-sofa-${Date.now()}`,
      price: calculatePrice,
      primary_image: SOFA_TYPES.find((t) => t.id === customization.type)?.image,
      images: [],
      stock_quantity: 1,
    } as any;

    await addItem(customProduct, 1, { ...customization, type: undefined, isCustomSofa: true }, true);
    toast.success('Custom sofa added to cart');
    router.push('/cart');
  };

  const handleRequestQuote = async () => {
    if (!user) {
      toast.error('Please login to request a quote');
      router.push('/auth/login');
      return;
    }

    const sofaType = SOFA_TYPES.find((t) => t.id === customization.type);
    const color = COLORS.find((c) => c.id === customization.color);

    const { error } = await supabase.from('customization_requests').insert({
      user_id: user.id,
      sofa_type: customization.type,
      dimensions: customization.dimensions,
      fabric_type: customization.fabric,
      fabric_color: color?.name || customization.color,
      foam_type: customization.foam,
      leg_type: customization.legs,
      stitching_style: customization.stitching,
      cushion_style: customization.cushion,
      extra_features: customization.features,
      special_instructions: customization.notes,
      reference_image_url: customization.referenceImage,
      estimated_price: calculatePrice,
      status: 'pending',
    });

    if (error) {
      toast.error('Failed to submit request');
    } else {
      toast.success('Your customization request has been submitted! Our team will contact you shortly.');
      router.push('/dashboard');
    }
  };

  const toggleFeature = (featureId: string) => {
    setCustomization((prev) => ({
      ...prev,
      features: prev.features.includes(featureId)
        ? prev.features.filter((f) => f !== featureId)
        : [...prev.features, featureId],
    }));
  };

  const updateDimension = (key: 'width' | 'height' | 'depth', value: number) => {
    setCustomization((prev) => ({
      ...prev,
      dimensions: { ...prev.dimensions, [key]: value },
    }));
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="bg-primary py-12">
        <div className="container-luxury text-center">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="heading-lg text-white mb-4"
          >
            Design Your Perfect Sofa
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-white/70 max-w-xl mx-auto"
          >
            Customize every detail to create a sofa that is uniquely yours
          </motion.p>
        </div>
      </div>

      <div className="container-luxury py-12">
        <div className="flex items-center justify-between mb-8 overflow-x-auto pb-4">
          {STEPS.map((step, index) => (
            <button
              key={step.id}
              onClick={() => setCurrentStep(index)}
              className={`flex flex-col items-center min-w-[80px] ${
                index <= currentStep ? 'text-primary' : 'text-text-muted'
              }`}
            >
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center border-2 mb-2 transition-colors ${
                  index < currentStep
                    ? 'bg-primary border-primary text-white'
                    : index === currentStep
                    ? 'border-accent bg-accent/10'
                    : 'border-border'
                }`}
              >
                {index < currentStep ? (
                  <Check className="w-5 h-5" />
                ) : (
                  <span className="font-medium">{index + 1}</span>
                )}
              </div>
              <span className="text-xs text-center hidden md:block">{step.title}</span>
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 min-w-0">
            <div className="bg-white rounded-2xl shadow-soft p-4 sm:p-6 md:p-8 min-w-0">
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentStep}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.3 }}
                >
                  {currentStep === 0 && (
                    <SofaTypeStep
                      customization={customization}
                      setCustomization={setCustomization}
                    />
                  )}
                  {currentStep === 1 && (
                    <DimensionsStep
                      customization={customization}
                      setCustomization={setCustomization}
                      updateDimension={updateDimension}
                    />
                  )}
                  {currentStep === 2 && (
                    <FabricStep
                      customization={customization}
                      setCustomization={setCustomization}
                    />
                  )}
                  {currentStep === 3 && (
                    <ColorStep
                      customization={customization}
                      setCustomization={setCustomization}
                    />
                  )}
                  {currentStep === 4 && (
                    <FoamStep
                      customization={customization}
                      setCustomization={setCustomization}
                    />
                  )}
                  {currentStep === 5 && (
                    <LegsStep
                      customization={customization}
                      setCustomization={setCustomization}
                    />
                  )}
                  {/* {currentStep === 6 && (
                    <StitchingStep
                      customization={customization}
                      setCustomization={setCustomization}
                    />
                  )} */}
                  {currentStep === 7 && (
                    <CushionStep
                      customization={customization}
                      setCustomization={setCustomization}
                    />
                  )}
                  {currentStep === 8 && (
                    <FeaturesStep
                      customization={customization}
                      toggleFeature={toggleFeature}
                    />
                  )}
                  {currentStep === 9 && (
                    <NotesStep
                      customization={customization}
                      setCustomization={setCustomization}
                    />
                  )}
                </motion.div>
              </AnimatePresence>

              <div className="flex flex-wrap gap-3 justify-between mt-8 pt-6 border-t border-border">
                <button
                  onClick={handlePrev}
                  disabled={currentStep === 0}
                  className="btn-secondary flex-1 sm:flex-none disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <ChevronLeft className="w-5 h-5 mr-2" />
                  Previous
                </button>
                {currentStep < STEPS.length - 1 ? (
                  <button onClick={handleNext} className="btn-primary flex-1 sm:flex-none">
                    Next
                    <ChevronRight className="w-5 h-5 ml-2" />
                  </button>
                ) : (
                  <div className="flex flex-wrap gap-3">
                    <button onClick={handleRequestQuote} className="btn-secondary flex-1 sm:flex-none">
                      Request Quote
                    </button>
                    <button onClick={handleAddToCart} className="btn-primary flex-1 sm:flex-none">
                      <ShoppingBag className="w-5 h-5 mr-2" />
                      Add to Cart
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="lg:col-span-1 min-w-0">
            <div className="bg-white rounded-2xl shadow-soft p-4 sm:p-6 sticky top-24 min-w-0">
              <h3 className="font-semibold text-primary mb-4">Your Custom Sofa</h3>

              <div className="aspect-square rounded-xl overflow-hidden bg-background mb-4">
                {customization.type ? (
                  <img
                    src={SOFA_TYPES.find((t) => t.id === customization.type)?.image}
                    alt="Your sofa"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-text-muted">
                    Select a sofa type
                  </div>
                )}
              </div>

              <div className="space-y-3 text-sm">
                {customization.type && (
                  <div className="flex justify-between">
                    <span className="text-text-muted">Type</span>
                    <span className="font-medium">{SOFA_TYPES.find((t) => t.id === customization.type)?.name}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-text-muted">Width</span>
                  <span className="font-medium">{customization.dimensions.width} {customization.dimensions.unit}</span>
                </div>
                {customization.fabric && (
                  <div className="flex justify-between">
                    <span className="text-text-muted">Fabric</span>
                    <span className="font-medium">{FABRIC_TYPES.find((f) => f.id === customization.fabric)?.name}</span>
                  </div>
                )}
                {customization.color && (
                  <div className="flex justify-between items-center">
                    <span className="text-text-muted">Color</span>
                    <div className="flex items-center gap-2">
                      <div
                        className="w-4 h-4 rounded-full border border-border"
                        style={{ backgroundColor: COLORS.find((c) => c.id === customization.color)?.hex }}
                      />
                      <span className="font-medium">{COLORS.find((c) => c.id === customization.color)?.name}</span>
                    </div>
                  </div>
                )}
                {customization.foam && (
                  <div className="flex justify-between">
                    <span className="text-text-muted">Foam</span>
                    <span className="font-medium">{FOAM_TYPES.find((f) => f.id === customization.foam)?.name}</span>
                  </div>
                )}
                {customization.features.length > 0 && (
                  <div className="pt-2 border-t border-border">
                    <span className="text-text-muted">Extra Features: </span>
                    <span className="font-medium">{customization.features.length} selected</span>
                  </div>
                )}
              </div>

              <div className="mt-6 pt-4 border-t border-border">
                <div className="flex justify-between items-baseline mb-2">
                  <span className="text-text-muted">Estimated Price</span>
                  <span className="text-2xl font-bold text-primary">{formatPrice(calculatePrice)}</span>
                </div>
                <p className="text-xs text-text-muted">
                  Final price may vary based on exact specifications
                </p>
              </div>

              <div className="mt-4 p-3 bg-accent/10 rounded-lg flex items-start gap-2">
                <Info className="w-5 h-5 text-accent flex-shrink-0 mt-0.5" />
                <p className="text-xs text-text-light">
                  Delivery: 4-6 weeks. Our team will contact you to confirm details before production.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function SofaTypeStep({ customization, setCustomization }: { customization: any; setCustomization: any }) {
  return (
    <div>
      <h2 className="heading-md mb-2">Choose Your Sofa Type</h2>
      <p className="text-text-light mb-6">Select the style that fits your space</p>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {SOFA_TYPES.map((type) => (
          <button
            key={type.id}
            onClick={() => setCustomization((prev: any) => ({ ...prev, type: type.id }))}
            className={`relative rounded-xl overflow-hidden transition-all ${
              customization.type === type.id
                ? 'ring-2 ring-accent ring-offset-2'
                : 'hover:shadow-medium'
            }`}
          >
            <div className="aspect-[4/3]">
              <img src={type.image} alt={type.name} className="w-full h-full object-cover" />
            </div>
            <div className="p-4 bg-white">
              <h3 className="font-semibold text-primary">{type.name}</h3>
              <p className="text-sm text-text-muted">From {formatPrice(type.minPrice)}</p>
            </div>
            {customization.type === type.id && (
              <div className="absolute top-2 right-2 w-6 h-6 bg-accent rounded-full flex items-center justify-center">
                <Check className="w-4 h-4 text-primary" />
              </div>
            )}
          </button>
        ))}
      </div>
    </div>
  );
}

function DimensionsStep({ customization, setCustomization, updateDimension }: { customization: any; setCustomization: any; updateDimension: (key: 'width' | 'height' | 'depth', value: number) => void }) {
  return (
    <div>
      <h2 className="heading-md mb-2">Set Your Dimensions</h2>
      <p className="text-text-light mb-6">Customize the size to fit your space perfectly</p>

      <div className="grid md:grid-cols-3 gap-6">
        <div>
          <label className="block text-sm font-medium text-text mb-2">Width (cm)</label>
          <div className="flex items-center gap-3">
            <button
              onClick={() => updateDimension('width', Math.max(100, customization.dimensions.width - 10))}
              className="w-12 h-12 rounded-xl bg-background flex items-center justify-center hover:bg-accent/20 transition-colors"
            >
              <Minus className="w-5 h-5" />
            </button>
            <input
              type="number"
              value={customization.dimensions.width}
              onChange={(e) => updateDimension('width', Number(e.target.value))}
              className="flex-1 h-12 text-center text-xl font-bold input-luxury"
              min={100}
              max={500}
            />
            <button
              onClick={() => updateDimension('width', Math.min(500, customization.dimensions.width + 10))}
              className="w-12 h-12 rounded-xl bg-background flex items-center justify-center hover:bg-accent/20 transition-colors"
            >
              <Plus className="w-5 h-5" />
            </button>
          </div>
          <p className="text-xs text-text-muted mt-2">Range: 100-500 cm</p>
        </div>

        <div>
          <label className="block text-sm font-medium text-text mb-2">Height (cm)</label>
          <div className="flex items-center gap-3">
            <button
              onClick={() => updateDimension('height', Math.max(70, customization.dimensions.height - 5))}
              className="w-12 h-12 rounded-xl bg-background flex items-center justify-center hover:bg-accent/20 transition-colors"
            >
              <Minus className="w-5 h-5" />
            </button>
            <input
              type="number"
              value={customization.dimensions.height}
              onChange={(e) => updateDimension('height', Number(e.target.value))}
              className="flex-1 h-12 text-center text-xl font-bold input-luxury"
              min={70}
              max={120}
            />
            <button
              onClick={() => updateDimension('height', Math.min(120, customization.dimensions.height + 5))}
              className="w-12 h-12 rounded-xl bg-background flex items-center justify-center hover:bg-accent/20 transition-colors"
            >
              <Plus className="w-5 h-5" />
            </button>
          </div>
          <p className="text-xs text-text-muted mt-2">Range: 70-120 cm</p>
        </div>

        <div>
          <label className="block text-sm font-medium text-text mb-2">Depth (cm)</label>
          <div className="flex items-center gap-3">
            <button
              onClick={() => updateDimension('depth', Math.max(60, customization.dimensions.depth - 5))}
              className="w-12 h-12 rounded-xl bg-background flex items-center justify-center hover:bg-accent/20 transition-colors"
            >
              <Minus className="w-5 h-5" />
            </button>
            <input
              type="number"
              value={customization.dimensions.depth}
              onChange={(e) => updateDimension('depth', Number(e.target.value))}
              className="flex-1 h-12 text-center text-xl font-bold input-luxury"
              min={60}
              max={120}
            />
            <button
              onClick={() => updateDimension('depth', Math.min(120, customization.dimensions.depth + 5))}
              className="w-12 h-12 rounded-xl bg-background flex items-center justify-center hover:bg-accent/20 transition-colors"
            >
              <Plus className="w-5 h-5" />
            </button>
          </div>
          <p className="text-xs text-text-muted mt-2">Range: 60-120 cm</p>
        </div>
      </div>
    </div>
  );
}

function FabricStep({ customization, setCustomization }: { customization: any; setCustomization: any }) {
  return (
    <div>
      <h2 className="heading-md mb-2">Choose Your Fabric</h2>
      <p className="text-text-light mb-6">Select the material for your sofa</p>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {FABRIC_TYPES.map((fabric) => (
          <button
            key={fabric.id}
            onClick={() => setCustomization((prev: any) => ({ ...prev, fabric: fabric.id }))}
            className={`p-4 rounded-xl transition-all ${
              customization.fabric === fabric.id
                ? 'bg-primary text-white'
                : 'bg-background hover:bg-accent/10'
            }`}
          >
            <h3 className="font-semibold">{fabric.name}</h3>
            <p className={`text-sm ${customization.fabric === fabric.id ? 'text-white/70' : 'text-text-muted'}`}>
              {fabric.description}
            </p>
            <p className={`text-sm mt-2 font-medium ${customization.fabric === fabric.id ? 'text-accent' : 'text-primary'}`}>
              {fabric.priceMultiplier > 1 ? `+${Math.round((fabric.priceMultiplier - 1) * 100)}%` : 'Base Price'}
            </p>
          </button>
        ))}
      </div>
    </div>
  );
}

function ColorStep({ customization, setCustomization }: { customization: any; setCustomization: any }) {
  return (
    <div>
      <h2 className="heading-md mb-2">Choose Your Color</h2>
      <p className="text-text-light mb-6">Pick the perfect shade for your space</p>
      <div className="grid grid-cols-4 md:grid-cols-5 gap-4">
        {COLORS.map((color) => (
          <button
            key={color.id}
            onClick={() => setCustomization((prev: any) => ({ ...prev, color: color.id }))}
            className="flex flex-col items-center"
          >
            <div
              className={`w-12 h-12 md:w-16 md:h-16 rounded-full border-2 transition-all ${
                customization.color === color.id
                  ? 'border-accent scale-110 shadow-medium'
                  : 'border-transparent'
              }`}
              style={{ backgroundColor: color.hex }}
            />
            <span className="text-xs text-text-muted mt-2 text-center">{color.name}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

function FoamStep({ customization, setCustomization }: { customization: any; setCustomization: any }) {
  return (
    <div>
      <h2 className="heading-md mb-2">Select Comfort Level</h2>
      <p className="text-text-light mb-6">Choose the foam density for your comfort</p>
      <div className="grid md:grid-cols-2 gap-4">
        {FOAM_TYPES.map((foam) => (
          <button
            key={foam.id}
            onClick={() => setCustomization((prev: any) => ({ ...prev, foam: foam.id }))}
            className={`p-6 rounded-xl text-left transition-all ${
              customization.foam === foam.id
                ? 'bg-primary text-white'
                : 'bg-background hover:bg-accent/10'
            }`}
          >
            <h3 className="font-semibold text-lg">{foam.name}</h3>
            <p className={`text-sm mt-1 ${customization.foam === foam.id ? 'text-white/70' : 'text-text-muted'}`}>
              {foam.description}
            </p>
            <p className={`text-sm mt-3 font-medium ${customization.foam === foam.id ? 'text-accent' : 'text-primary'}`}>
              {foam.priceMultiplier > 1 ? `+${Math.round((foam.priceMultiplier - 1) * 100)}%` : 'Included'}
            </p>
          </button>
        ))}
      </div>
    </div>
  );
}

function LegsStep({ customization, setCustomization }: { customization: any; setCustomization: any }) {
  return (
    <div>
      <h2 className="heading-md mb-2">Select Leg Style</h2>
      <p className="text-text-light mb-6">Choose the base that complements your decor</p>
      <div className="grid md:grid-cols-2 gap-4">
        {LEG_TYPES.map((leg) => (
          <button
            key={leg.id}
            onClick={() => setCustomization((prev: any) => ({ ...prev, legs: leg.id }))}
            className={`p-4 rounded-xl text-left transition-all ${
              customization.legs === leg.id
                ? 'bg-primary text-white'
                : 'bg-background hover:bg-accent/10'
            }`}
          >
            <h3 className="font-semibold">{leg.name}</h3>
            <p className={`text-sm ${customization.legs === leg.id ? 'text-white/70' : 'text-text-muted'}`}>
              {leg.description}
            </p>
            <p className={`text-sm mt-2 font-medium ${customization.legs === leg.id ? 'text-accent' : 'text-primary'}`}>
              +{formatPrice(leg.price)}
            </p>
          </button>
        ))}
      </div>
    </div>
  );
}

// function StitchingStep({ customization, setCustomization }: { customization: any; setCustomization: any }) {
//   return (
//     <div>
//       <h2 className="heading-md mb-2">Select Stitching Style</h2>
//       <p className="text-text-light mb-6">Choose the detail that defines your sofa&apos;s character</p>
//       <div className="grid md:grid-cols-2 gap-4">
//         {STITCHING_STYLES.map((stitch) => (
//           <button
//             key={stitch.id}
//             onClick={() => setCustomization((prev: any) => ({ ...prev, stitching: stitch.id }))}
//             className={`p-4 rounded-xl text-left transition-all ${
//               customization.stitching === stitch.id
//                 ? 'bg-primary text-white'
//                 : 'bg-background hover:bg-accent/10'
//             }`}
//           >
//             <h3 className="font-semibold">{stitch.name}</h3>
//             <p className={`text-sm ${customization.stitching === stitch.id ? 'text-white/70' : 'text-text-muted'}`}>
//               {stitch.description}
//             </p>
//             <p className={`text-sm mt-2 font-medium ${customization.stitching === stitch.id ? 'text-accent' : 'text-primary'}`}>
//               {stitch.price > 0 ? `+${formatPrice(stitch.price)}` : 'Included'}
//             </p>
//           </button>
//         ))}
//       </div>
//     </div>
//   );
// }

function CushionStep({ customization, setCustomization }: { customization: any; setCustomization: any }) {
  return (
    <div>
      <h2 className="heading-md mb-2">Select Cushion Style</h2>
      <p className="text-text-light mb-6">Choose how your cushions are styled</p>
      <div className="grid md:grid-cols-3 gap-4">
        {CUSHION_STYLES.map((cushion) => (
          <button
            key={cushion.id}
            onClick={() => setCustomization((prev: any) => ({ ...prev, cushion: cushion.id }))}
            className={`p-4 rounded-xl text-left transition-all ${
              customization.cushion === cushion.id
                ? 'bg-primary text-white'
                : 'bg-background hover:bg-accent/10'
            }`}
          >
            <h3 className="font-semibold">{cushion.name}</h3>
            <p className={`text-sm mt-1 ${customization.cushion === cushion.id ? 'text-white/70' : 'text-text-muted'}`}>
              {cushion.description}
            </p>
            <p className={`text-sm mt-2 font-medium ${customization.cushion === cushion.id ? 'text-accent' : 'text-primary'}`}>
              {cushion.price > 0 ? `+${formatPrice(cushion.price)}` : 'Included'}
            </p>
          </button>
        ))}
      </div>
    </div>
  );
}

function FeaturesStep({ customization, toggleFeature }: { customization: any; toggleFeature: (id: string) => void }) {
  return (
    <div>
      <h2 className="heading-md mb-2">Add Extra Features</h2>
      <p className="text-text-light mb-6">Enhance your sofa with additional functionality</p>
      <div className="grid md:grid-cols-2 gap-4">
        {EXTRA_FEATURES.map((feature) => (
          <button
            key={feature.id}
            onClick={() => toggleFeature(feature.id)}
            className={`p-4 rounded-xl text-left transition-all border-2 ${
              customization.features.includes(feature.id)
                ? 'border-accent bg-accent/10'
                : 'border-transparent bg-background hover:bg-accent/5'
            }`}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-semibold">{feature.name}</h3>
              {customization.features.includes(feature.id) && (
                <Check className="w-5 h-5 text-accent" />
              )}
            </div>
            <p className="text-sm text-text-muted mt-1">{feature.description}</p>
            <p className="text-sm mt-2 font-medium text-primary">
              +{formatPrice(feature.price)}
            </p>
          </button>
        ))}
      </div>
    </div>
  );
}

function NotesStep({ customization, setCustomization }: { customization: any; setCustomization: any }) {
  return (
    <div>
      <h2 className="heading-md mb-2">Special Instructions</h2>
      <p className="text-text-light mb-6">Add any special requirements or notes for our craftsmen</p>

      <textarea
        value={customization.notes}
        onChange={(e) => setCustomization((prev: any) => ({ ...prev, notes: e.target.value }))}
        placeholder="E.g., 'The sofa will be placed in a corner', 'Need matching throw pillows', etc."
        className="w-full h-40 input-luxury resize-none"
      />

      <div className="mt-6">
        <h3 className="font-semibold text-primary mb-3">Upload Reference Image (Optional)</h3>
        <div className="border-2 border-dashed border-border rounded-xl p-8 text-center">
          <Upload className="w-10 h-10 text-text-muted mx-auto mb-4" />
          <p className="text-text-light mb-2">Drag and drop an image, or click to browse</p>
          <button className="btn-secondary text-sm py-2 px-4">Choose File</button>
        </div>
      </div>
    </div>
  );
}

function formatPrice(price: number) {
  return new Intl.NumberFormat('en-PK', {
    style: 'currency',
    currency: 'PKR',
    maximumFractionDigits: 0,
  }).format(price);
}
