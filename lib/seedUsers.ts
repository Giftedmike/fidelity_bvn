// Hardcoded seed users with plain text passwords and staff IDs
const seedUsers = [
  {
    id: 1,
    email: 'jakoko.bingo@techbank.com',
    password: 'password',
    staffId: 'SBT0622',
    bankbranch: 'Lagos Island',
    role: 'staff', // Regular staff - can validate BVN
  },
  {
    id: 2,
    email: 'admin@techbank.com',
    password: 'password',
    staffId: 'SBT0266',
    bankbranch: 'Kano 2',
    role: 'head_of_operations', // Can view screenshots
  },
  {
    id: 3,
    email: 'auditor@techbank.com',
    password: 'password',
    staffId: 'SBT0100',
    bankbranch: 'Head Office',
    role: 'auditor', // Can view screenshots
  },
];

export { seedUsers };
export default seedUsers;
