
import { describe, it, beforeEach, after } from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import app from "../src/app.js";
import { pool } from "../src/config/database.js";

describe("Weigh Ticket API", () => {
  beforeEach(async () => {
    await pool.query("TRUNCATE TABLE weigh_tickets RESTART IDENTITY");
  });

  after(async () => {
    await pool.end();
  });

  it("GET /health should return healthy status", async () => {
    const response = await request(app).get("/health");

    assert.equal(response.status, 200);
    assert.equal(response.body.status, "healthy");
  });

  it("POST /tickets should create a ticket and calculate net weight", async () => {
    const response = await request(app)
      .post("/tickets")
      .send({
        grossWeight: 15000,
        tareWeight: 5000
      });

    assert.equal(response.status, 201);
    assert.equal(Number(response.body.grossWeight), 15000);
    assert.equal(Number(response.body.tareWeight), 5000);
    assert.equal(Number(response.body.netWeight), 10000);
  });

  it("POST /tickets should reject negative weights", async () => {
    const response = await request(app)
      .post("/tickets")
      .send({
        grossWeight: 15000,
        tareWeight: -500
      });

    assert.equal(response.status, 400);
  });

  it("POST /tickets should reject gross weight lower than tare weight", async () => {
    const response = await request(app)
      .post("/tickets")
      .send({
        grossWeight: 4000,
        tareWeight: 5000
      });

    assert.equal(response.status, 400);
  });

  it("GET /tickets should return all tickets", async () => {
    await request(app)
      .post("/tickets")
      .send({
        grossWeight: 15000,
        tareWeight: 5000
      });

    const response = await request(app).get("/tickets");

    assert.equal(response.status, 200);
    assert.equal(response.body.length, 1);
  });

  it("GET /tickets/:id should return a ticket", async () => {
    const created = await request(app)
      .post("/tickets")
      .send({
        grossWeight: 15000,
        tareWeight: 5000
      });

    const response = await request(app)
      .get(`/tickets/${created.body.id}`);

    assert.equal(response.status, 200);
    assert.equal(Number(response.body.netWeight), 10000);
  });

  it("GET /tickets/:id should return 404 for missing ticket", async () => {
    const response = await request(app).get("/tickets/999");

    assert.equal(response.status, 404);
  });

  it("should reject missing weight fields", async () => {
    const response = await request(app)
      .post("/tickets")
      .send({ grossWeight: 15000 });

    assert.equal(response.status, 400);
  });

  it("should reject zero gross weight", async () => {
    const response = await request(app)
      .post("/tickets")
      .send({
        grossWeight: 0,
        tareWeight: 0
      });

    assert.equal(response.status, 400);
  });

  it("should reject non-numeric weights", async () => {
    const response = await request(app)
      .post("/tickets")
      .send({
        grossWeight: "fifteen thousand",
        tareWeight: 5000
      });

    assert.equal(response.status, 400);
  });

  it("should reject invalid ticket IDs", async () => {
    const response = await request(app).get("/tickets/abc");

    assert.equal(response.status, 400);
  });
});
