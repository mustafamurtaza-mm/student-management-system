
process.env.DB_FILE = ":memory:";

const request = require("supertest");
const app = require("../app");

const db = require("better-sqlite3");
const testDb = new db(":memory:");

describe("Student Management API", () => {

  test("Should add a student", async () => {
    const response = await request(app)
      .post("/api/students")
      .send({
        name: "Ali",
        email: "ali@example.com",
        course: "Software Engineering"
      });

    expect(response.status).toBe(201);
    expect(response.body.name).toBe("Ali");
  });

  test("Should return all students", async () => {
    const response = await request(app)
      .get("/api/students");

    expect(response.status).toBe(200);
    expect(Array.isArray(response.body)).toBe(true);
  });

  test("Should reject incomplete student data", async () => {
    const response = await request(app)
      .post("/api/students")
      .send({ name: "Ahmed" });

    expect(response.status).toBe(400);
  });

});
