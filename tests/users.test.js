const request = require("supertest");
const app = require("../src/app");
const pool = require("../src/db");

describe("POST /users Integration Test", () => {

    const testEmail = `test${Date.now()}@example.com`;

    // Create users table before testing
    beforeAll(async () => {
        await pool.query(`
            CREATE TABLE IF NOT EXISTS users (
                id SERIAL PRIMARY KEY,
                name VARCHAR(100) NOT NULL,
                email VARCHAR(150) UNIQUE NOT NULL
            )
        `);
    });

    // Test user registration
    test("Should create a new user and store it in PostgreSQL", async () => {

        const response = await request(app)
            .post("/users")
            .send({
                name: "Zainab",
                email: testEmail
            });

        // Check API response
        expect(response.status).toBe(201);

        expect(response.body.message)
            .toBe("User created successfully");

        expect(response.body.user.name).toBe("Zainab");

        expect(response.body.user.email).toBe(testEmail);

        // Verify user actually exists in PostgreSQL
        const result = await pool.query(
            "SELECT * FROM users WHERE email = $1",
            [testEmail]
        );

        expect(result.rows.length).toBe(1);

        expect(result.rows[0].name).toBe("Zainab");
        expect(result.rows[0].email).toBe(testEmail);
    });

    // Clean up test data
    afterAll(async () => {

        await pool.query(
            "DELETE FROM users WHERE email = $1",
            [testEmail]
        );

        await pool.end();
    });

});