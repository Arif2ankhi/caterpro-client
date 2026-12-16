// Mock data for the landing page preview. Replace with API data later.

export interface MockPackage {
  id: string;
  name: string;
  description: string;
  category: string;
  pricePerPerson: number;
  minGuests: number;
  image: string;
  badge?: string;
}

export interface MockCategory {
  slug: string;
  name: string;
  tagline: string;
  packageCount: number;
  image: string;
}

const unsplash = (id: string, width = 1000) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=80`;

export const featuredPackages: MockPackage[] = [
  {
    id: "royal-wedding-feast",
    name: "Royal Wedding Feast",
    description:
      "A generous spread of aromatic kacchi, slow-roasted meats, fragrant rice and seasonal sweets for your biggest celebration.",
    category: "Wedding",
    pricePerPerson: 2450,
    minGuests: 100,
    badge: "Most requested",
    image: unsplash("photo-1519225421980-715cb0215aed"),
  },
  {
    id: "executive-corporate-lunch",
    name: "Executive Corporate Lunch",
    description:
      "Polished platters and balanced lunch bowls delivered on time for board meetings, launches and team away days.",
    category: "Corporate",
    pricePerPerson: 1150,
    minGuests: 30,
    image: unsplash("photo-1414235077428-338989a2e8c0"),
  },
  {
    id: "golden-birthday-table",
    name: "Golden Birthday Table",
    description:
      "Playful bite-size starters, crowd-pleasing mains and a show-stopping dessert table for every age and every wish.",
    category: "Birthday",
    pricePerPerson: 1350,
    minGuests: 25,
    image: unsplash("photo-1530103862676-de8c9debad1d"),
  },
  {
    id: "garden-soiree-grill",
    name: "Garden Soiree Grill",
    description:
      "Smoky live-grill favourites, fresh garden salads and chilled mocktails, styled for open-air evenings and courtyard parties.",
    category: "Outdoor",
    pricePerPerson: 1650,
    minGuests: 40,
    image: unsplash("photo-1555939594-58d7cb561ad1"),
  },
  {
    id: "family-sunday-dastarkhan",
    name: "Family Sunday Dastarkhan",
    description:
      "Comforting classics passed around the table — biryani, kebabs, bhuna dishes and mishti, made for second helpings.",
    category: "Family Gathering",
    pricePerPerson: 950,
    minGuests: 20,
    image: unsplash("photo-1504674900247-0877df9cc836"),
  },
  {
    id: "corporate-gala-dinner",
    name: "Corporate Gala Dinner",
    description:
      "A plated three-course menu with elegant canapés and attentive service for award nights, anniversaries and company galas.",
    category: "Corporate",
    pricePerPerson: 1850,
    minGuests: 50,
    image: unsplash("photo-1464366400600-7168b8af9bc3"),
  },
];

export const popularCategories: MockCategory[] = [
  {
    slug: "wedding",
    name: "Wedding",
    tagline: "Holud, akdh and reception menus",
    packageCount: 34,
    image: unsplash("photo-1519225421980-715cb0215aed", 800),
  },
  {
    slug: "corporate",
    name: "Corporate",
    tagline: "Launches, lunches and away days",
    packageCount: 22,
    image: unsplash("photo-1517248135467-4c7edcad34c4", 800),
  },
  {
    slug: "birthday",
    name: "Birthday",
    tagline: "Milestones big and small",
    packageCount: 28,
    image: unsplash("photo-1530103862676-de8c9debad1d", 800),
  },
  {
    slug: "outdoor",
    name: "Outdoor",
    tagline: "Garden parties and courtyard feasts",
    packageCount: 16,
    image: unsplash("photo-1555939594-58d7cb561ad1", 800),
  },
  {
    slug: "family-gathering",
    name: "Family Gathering",
    tagline: "Reunions and cozy weekends",
    packageCount: 19,
    image: unsplash("photo-1504674900247-0877df9cc836", 800),
  },
];
