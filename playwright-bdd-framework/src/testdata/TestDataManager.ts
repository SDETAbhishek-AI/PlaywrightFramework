import { readFileSync } from 'node:fs';
import path from 'node:path';

export type UserRecord = {
  username: string;
  password: string;
  role: string;
};

export type ProductRecord = {
  id: string;
  name: string;
  price: number;
  category: string;
};

type UsersFile = Record<string, UserRecord>;
type ProductsFile = Record<string, ProductRecord>;

const dataDir = path.resolve(process.cwd(), 'src/testdata');

export class TestDataManager {
  private static users?: UsersFile;
  private static products?: ProductsFile;

  static getUser(key: string): UserRecord {
    const users = this.loadUsers();
    const user = users[key];
    if (!user) {
      throw new Error(`User key not found in users.json: ${key}`);
    }
    return user;
  }

  static getProduct(key: string): ProductRecord {
    const products = this.loadProducts();
    const product = products[key];
    if (!product) {
      throw new Error(`Product key not found in products.json: ${key}`);
    }
    return product;
  }

  static getAllUsers(): UsersFile {
    return { ...this.loadUsers() };
  }

  static getAllProducts(): ProductsFile {
    return { ...this.loadProducts() };
  }

  private static loadUsers(): UsersFile {
    if (!this.users) {
      this.users = this.readJson<UsersFile>('users.json');
    }
    return this.users;
  }

  private static loadProducts(): ProductsFile {
    if (!this.products) {
      this.products = this.readJson<ProductsFile>('products.json');
    }
    return this.products;
  }

  private static readJson<T>(fileName: string): T {
    const filePath = path.join(dataDir, fileName);
    const raw = readFileSync(filePath, 'utf8');
    return JSON.parse(raw) as T;
  }

  static reset(): void {
    this.users = undefined;
    this.products = undefined;
  }
}
