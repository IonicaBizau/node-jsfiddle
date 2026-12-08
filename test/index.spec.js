"use strict";

const jsfiddle = require("../lib");
const expect = require('chai').expect;

describe("General JSFiddle tests", () => {

  describe("Panes", () => {

    it("should contain HTML", done => {
      jsfiddle.getFiddle("lucillevl/o5skom1u", function (err, res) {
        expect(res.html).to.not.be.empty;
        done()
      });
    })

    it("should contain JavaScript", done => {
      jsfiddle.getFiddle("lucillevl/o5skom1u", function (err, res) {
        expect(res.js).to.not.be.empty;
        done()
      });
    })

    it("should contain CSS", done => {
      jsfiddle.getFiddle("lucillevl/o5skom1u", function (err, res) {
        expect(res.css).to.not.be.empty;
        done()
      });
    })

  })

  describe("Resources", () => {

    it("should not be present", done => {
      jsfiddle.getFiddle("lucillevl/o5skom1u", function (err, res) {
        expect(res.resources).to.be.empty;
        done()
      });
    })

    it("should have 2 urls", done => {
      jsfiddle.getFiddle("KeesCBakker/32qv5dy6/", function (err, res) {
        expect(res.resources).not.to.be.empty;
        expect(res.resources).to.contain("https://cdnjs.cloudflare.com/ajax/libs/knockout/3.5.0/knockout-min.js");
        expect(res.resources).to.contain("https://cdnjs.cloudflare.com/ajax/libs/font-awesome/5.11.2/css/all.min.css");
        done()
      });
    })

  })

  describe("Page formats", () => {

    const Request = require("request");
    const originalGet = Request.get;
    const stub = body => { Request.get = (url, cb) => cb(null, { statusCode: 200 }, body); };
    afterEach(() => { Request.get = originalGet; });

    it("should parse the new editor page", done => {
      const value = {
        html: '<script src="https://example.com/a.js"></script>\n<link rel="stylesheet" href="https://example.com/b.css">\n<h1>Hi</h1>'
      , js: "alert(1)"
      , css: "h1 {}"
      };
      stub('<script type="application/json" id="editor-bootstrap">' + JSON.stringify({ config: { value } }).replace(/</g, "\\u003c") + '</script>');
      jsfiddle.getFiddle("foo/bar", function (err, res) {
        expect(err).to.be.null;
        expect(res.html).to.equal(value.html);
        expect(res.js).to.equal("alert(1)");
        expect(res.css).to.equal("h1 {}");
        expect(res.resources).to.deep.equal(["https://example.com/a.js", "https://example.com/b.css"]);
        done()
      });
    })

    it("should parse the legacy embedded page", done => {
      stub('<pre>alert(1)</pre><pre>&lt;h1&gt;Hi&lt;/h1&gt;</pre><pre>h1 {}</pre><ul class="resources"><li><a href="https://example.com/a.js">a.js</a></li></ul>');
      jsfiddle.getFiddle("foo/bar", function (err, res) {
        expect(err).to.be.null;
        expect(res.html).to.equal("<h1>Hi</h1>");
        expect(res.js).to.equal("alert(1)");
        expect(res.css).to.equal("h1 {}");
        expect(res.resources).to.deep.equal(["https://example.com/a.js"]);
        done()
      });
    })

  })

});
