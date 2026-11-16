
export class AIProvider {
  constructor(name) {
    if (new.target === AIProvider) {
      throw new Error("AIProvider cannot be instantiated directly.");
    }

    this.name = name;
  }

  async generate() {
    throw new Error(
      `${this.name} must implement the generate() method.`
    );
  }

  async review() {
    throw new Error(
      `${this.name} must implement the review() method.`
    );
  }
}
