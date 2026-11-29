import { getUsers, type User } from "./library";

export async function highestEarners() {
  const users = await getUsers();

  console.log({ users });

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
