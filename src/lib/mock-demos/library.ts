export const moduleState = {
  currentValue: 0,
  bumpTheValue() {
    return this.increment();
  },
  increment() {
    return ++this.currentValue;
  },
  decrement() {
    return --this.currentValue;
  },
  return42: () => 42,
  methodWithArg: (x: number) => x + 1,
};

export function add(a: number, b: number) {
  return a + b;
}

export function plusOne(a: number) {
  return a + 1;
}

export type User = {
  id: number;
  name: string;
  earnings: number;
};

export async function getUsers() {
  return (await fetch("https://not-valid.com/api/foo/baj")).json() as Promise<User[]>;
}

export async function highestEarnersBad() {
  const users = await getUsers();

  let highestEarners: User[] = [];

  for (const user of users) {
    if (!highestEarners.length || user.earnings > highestEarners[0].earnings) {
      highestEarners = [user];
    } else if (user.earnings === highestEarners[0].earnings) {
      highestEarners.push(user);
    }
  }

  return highestEarners;
}
