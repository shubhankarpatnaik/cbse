export const contentRegistry = {
  classes: [
    {
      id: '9',
      label: 'Class 9',
      subjects: [
        {
          id: 'science',
          label: 'Science',
          chapters: [
            { id: '9-sci-1', number: 1, name: 'Matter in Our Surroundings', keyTerms: ['particle', 'diffusion', 'state of matter', 'latent heat'] },
            { id: '9-sci-5', number: 5, name: 'The Fundamental Unit of Life', keyTerms: ['cell membrane', 'nucleus', 'mitochondria', 'plastids'] },
            { id: '9-sci-6', number: 6, name: 'Tissues', keyTerms: ['epithelial', 'meristematic', 'xylem', 'phloem'] }
          ]
        },
        {
          id: 'math',
          label: 'Mathematics',
          chapters: [
            { id: '9-math-2', number: 2, name: 'Polynomials', keyTerms: ['degree', 'zeroes', 'remainder theorem', 'factorisation'] },
            { id: '9-math-6', number: 6, name: 'Lines and Angles', keyTerms: ['transversal', 'alternate angles', 'linear pair', 'vertically opposite'] }
          ]
        }
      ]
    },
    {
      id: '10',
      label: 'Class 10',
      subjects: [
        {
          id: 'science',
          label: 'Science',
          chapters: [
            { id: '10-sci-1', number: 1, name: 'Chemical Reactions and Equations', keyTerms: ['balanced equation', 'oxidation', 'reduction', 'corrosion'] },
            { id: '10-sci-6', number: 6, name: 'Life Processes', keyTerms: ['nutrition', 'respiration', 'transportation', 'excretion'] }
          ]
        },
        {
          id: 'social-science',
          label: 'Social Science',
          chapters: [
            { id: '10-sst-1', number: 1, name: 'The Rise of Nationalism in Europe', keyTerms: ['nation-state', 'liberalism', 'romanticism', 'Napoleon'] },
            { id: '10-sst-2', number: 2, name: 'Nationalism in India', keyTerms: ['satyagraha', 'khilafat', 'civil disobedience', 'swadeshi'] }
          ]
        }
      ]
    },
    {
      id: '11',
      label: 'Class 11',
      subjects: [
        {
          id: 'physics',
          label: 'Physics',
          chapters: [
            { id: '11-phy-1', number: 1, name: 'Physical World', keyTerms: ['fundamental force', 'conservation law', 'scientific method'] },
            { id: '11-phy-2', number: 2, name: 'Units and Measurements', keyTerms: ['SI unit', 'dimension', 'significant figures', 'error analysis'] }
          ]
        },
        {
          id: 'chemistry',
          label: 'Chemistry',
          chapters: [
            { id: '11-chem-1', number: 1, name: 'Some Basic Concepts of Chemistry', keyTerms: ['mole', 'stoichiometry', 'molarity', 'limiting reagent'] }
          ]
        }
      ]
    },
    {
      id: '12',
      label: 'Class 12',
      subjects: [
        {
          id: 'physics',
          label: 'Physics',
          chapters: [
            { id: '12-phy-1', number: 1, name: 'Electric Charges and Fields', keyTerms: ['coulomb law', 'electric field', 'flux', 'gauss theorem'] },
            { id: '12-phy-2', number: 2, name: 'Electrostatic Potential and Capacitance', keyTerms: ['potential difference', 'equipotential', 'capacitor', 'dielectric'] }
          ]
        },
        {
          id: 'biology',
          label: 'Biology',
          chapters: [
            { id: '12-bio-6', number: 6, name: 'Molecular Basis of Inheritance', keyTerms: ['DNA replication', 'transcription', 'translation', 'lac operon'] }
          ]
        }
      ]
    }
  ]
};

export const contentTypes = ['question-bank', 'notes', 'mcq', 'mind-map', 'revision-notes'];

export function findSelection(classId, subjectId, chapterId) {
  const classData = contentRegistry.classes.find((cls) => cls.id === classId);
  if (!classData) return null;
  const subjectData = classData.subjects.find((sub) => sub.id === subjectId);
  if (!subjectData) return null;
  const chapterData = subjectData.chapters.find((ch) => ch.id === chapterId);
  if (!chapterData) return null;
  return { classData, subjectData, chapterData };
}

export function resolveChapterAlias(alias, classId, subjectId) {
  if (!alias) return null;
  const query = alias.toLowerCase().trim();
  const classData = contentRegistry.classes.find((cls) => cls.id === classId);
  if (!classData) return null;
  const subjectData = classData.subjects.find((sub) => sub.id === subjectId);
  if (!subjectData) return null;

  return subjectData.chapters.find((chapter) => {
    const name = chapter.name.toLowerCase();
    return (
      name === query ||
      query.includes(`chapter ${chapter.number}`) ||
      query.includes(`${subjectData.label.toLowerCase()} chapter ${chapter.number}`)
    );
  }) || null;
}
