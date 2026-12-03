export interface Author {
  name: string;
  title: string;
  avatar: string;
  linkedin: string;
}

export const defaultAuthorId = 'clement-cazaud';

export const authors: Record<string, Author> = {
  'clement-cazaud': {
    name: 'Clément Cazaud',
    title: 'CEO',
    avatar: '/clement-cazaud.jpg',
    linkedin: 'https://www.linkedin.com/in/clement-cazaud',
  },
  'brahim-ben-helal': {
    name: 'Brahim Ben Helal',
    title: 'CRO',
    avatar: '/brahim-ben-helal.jpg',
    linkedin: 'https://www.linkedin.com/in/brahim-ben-helal-50273856',
  },
  'hamza-abidi': {
    name: 'Hamza Abidi',
    title: 'CTO',
    avatar: '/hamza-abidi.png',
    linkedin: 'https://www.linkedin.com/in/abidihamza',
  },
};

export function getAuthor(authorId?: string): Author {
  return (authorId && authors[authorId]) || authors[defaultAuthorId];
}
