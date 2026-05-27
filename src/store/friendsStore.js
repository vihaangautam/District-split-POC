import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { v4 as uuidv4 } from 'uuid';

const initialFriends = [
  { id: 'f1', name: 'Kabir', upiId: 'kabir@okaxis', avatarColor: '#FF6B6B', initials: 'K' },
  { id: 'f2', name: 'Meghna', upiId: 'meghna@okhdfc', avatarColor: '#4D96FF', initials: 'M' },
  { id: 'f3', name: 'Rohan', upiId: 'rohan@okicici', avatarColor: '#6BCB77', initials: 'R' },
  { id: 'f4', name: 'Ananya', upiId: 'ananya@paytm', avatarColor: '#FFD93D', initials: 'A' },
  { id: 'f5', name: 'Ishaan', upiId: 'ishaan@ybl', avatarColor: '#9C27B0', initials: 'I' }
];

const useFriendsStore = create(
  persist(
    (set, get) => ({
      friends: initialFriends,

      addFriend: (name, upiId) => {
        const colors = ['#FF6B6B', '#4D96FF', '#6BCB77', '#FFD93D', '#9C27B0', '#FF9F43', '#00D2C4'];
        const randomColor = colors[Math.floor(Math.random() * colors.length)];
        const initials = name.trim().charAt(0).toUpperCase() || 'F';
        
        const newFriend = {
          id: uuidv4(),
          name: name.trim(),
          upiId: upiId.trim(),
          avatarColor: randomColor,
          initials
        };

        set((state) => ({
          friends: [...state.friends, newFriend]
        }));

        return newFriend;
      },

      removeFriend: (id) => set((state) => ({
        friends: state.friends.filter(f => f.id !== id)
      })),

      getFriendById: (id) => {
        return get().friends.find(f => f.id === id);
      }
    }),
    {
      name: 'district-friends-storage',
      version: 1,
    }
  )
);

export default useFriendsStore;
