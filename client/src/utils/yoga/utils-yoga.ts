// import { Pose } from '@/src/models/yoga/poses.models';

// export function filterYogaPoses(
//   poses: Pose[],
//   filters: {
//     searchTerm?: string;
//     categories?: string[];
//     dificulties: string[];
//   }
// ) {
//   const { searchTerm = '', categories = [], dificulties = [] } = filters;

//   const lowerCaseSearchTerm = searchTerm.toLowerCase();

//   let filteredPoses = poses;

//   if (categories.length > 0) {
//     filteredPoses = filteredPoses.filter((pose) => pose.categories.some((category) => categories.includes(category)));
//   }

//   if (dificulties.length > 0) {
//     filteredPoses = filteredPoses.filter((pose) => dificulties.includes(pose.difficulty));
//   }

//   if (searchTerm) {
//     filteredPoses = filteredPoses.filter((pose) => {
//       const { name } = pose;
//       return (
//         name.sanskritUtf8.toLowerCase().includes(lowerCaseSearchTerm) ||
//         name.english.toLowerCase().includes(lowerCaseSearchTerm) ||
//         name.spanish.toLowerCase().includes(lowerCaseSearchTerm)
//       );
//     });
//   }

//   return filteredPoses;
// }

export const openInNewTab = (url: string) => {
  window.open(url, '_blank', 'noreferrer');
};

export function delay(sec = 3): Promise<void> {
  const ms = sec * 1000;
  return new Promise((resolve) => setTimeout(resolve, ms));
}
