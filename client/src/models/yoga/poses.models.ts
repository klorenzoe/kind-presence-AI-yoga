export interface Pose {
  benefits: Benefits;
  description: Benefits;
  difficulty: string;
  entity: string;
  images: Images;
  infoType: string;
  key: string;
  name: Name;
  officialName: string;
  categories: string[];
}

interface Name {
  english: string;
  sanskrit: string;
  sanskritUtf8: string;
  spanish: string;
}

interface Images {
  pose: {
    v1: string[];
  };
}

interface Benefits {
  english: string;
  spanish: string;
}

export interface PoseFilters {
  searchTerm: string;
  categories: string[];
  dificulties: string[];
}
