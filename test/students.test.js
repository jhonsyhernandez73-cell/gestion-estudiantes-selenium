
const { Builder, By, until } = require("selenium-webdriver");
const assert = require("node:assert/strict");
const fs = require("node:fs");

describe("Sistema de Gestion de Estudiantes", function () {

    this.timeout(60000);

    let driver;

    beforeEach(async function () {
        driver = await new Builder()
            .forBrowser("MicrosoftEdge")
            .build();

        await driver.manage().window().maximize();
        await driver.get("http://localhost:8080");

        await driver.executeScript("localStorage.clear()");
        await driver.navigate().refresh();
    });

    afterEach(async function () {
        if (driver) {
            try {
                const screenshot = await driver.takeScreenshot();

                const name = this.currentTest.title
                    .replace(/[^a-zA-Z0-9]/g, "_");

                fs.mkdirSync("screenshots", { recursive: true });

                fs.writeFileSync(
                    `screenshots/${name}.png`,
                    screenshot,
                    "base64"
                );
            } finally {
                await driver.quit();
            }
        }
    });

    // FUNCIONES AUXILIARES

    async function escribir(id, valor) {
        const campo = await driver.findElement(By.id(id));
        await campo.clear();

        if (valor !== "") {
            await campo.sendKeys(valor);
        }
    }

    async function click(id) {
        await driver.findElement(By.id(id)).click();
    }

    async function aceptarAlerta() {
        await driver.wait(until.alertIsPresent(), 5000);
        const alerta = await driver.switchTo().alert();
        const mensaje = await alerta.getText();
        await alerta.accept();
        return mensaje;
    }

    async function login(usuario = "admin", clave = "Admin123") {
        await escribir("username", usuario);
        await escribir("password", clave);
        await click("loginButton");
    }

    async function registrar(
        nombre = "Juan Perez",
        matricula = "2026-0001",
        correo = "juan@example.com",
        carrera = "Software"
    ) {
        await escribir("nombre", nombre);
        await escribir("matricula", matricula);
        await escribir("correo", correo);
        await escribir("carrera", carrera);
        await click("submitButton");
        return await aceptarAlerta();
    }

    async function tabla() {
        return await driver.findElement(
            By.id("studentTable")
        ).getText();
    }

    async function total() {
        return await driver.findElement(
            By.id("totalStudents")
        ).getText();
    }

    // HU01 - INICIO DE SESION

    it("HU01 - Login - Camino feliz", async function () {
        await login();

        const main = await driver.findElement(By.css("main"));
        assert.equal(await main.isDisplayed(), true);
    });

    it("HU01 - Login - Negativa", async function () {
        await login("admin", "incorrecta");

        const error = await driver.findElement(
            By.id("loginError")
        ).getText();

        assert.ok(error.includes("incorrectos"));
        assert.equal(
            await driver.findElement(By.css("main")).isDisplayed(),
            false
        );
    });

    it("HU01 - Login - Limites", async function () {
        await escribir("username", "a".repeat(21));

        const usuario = await driver.findElement(
            By.id("username")
        ).getAttribute("value");

        assert.equal(usuario.length, 20);

        await escribir("password", "b".repeat(31));

        const clave = await driver.findElement(
            By.id("password")
        ).getAttribute("value");

        assert.equal(clave.length, 30);

        await click("loginButton");

        assert.equal(
            await driver.findElement(By.css("main")).isDisplayed(),
            false
        );
    });

    // HU02 - REGISTRAR ESTUDIANTE

    it("HU02 - Registrar - Camino feliz", async function () {
        await login();

        const mensaje = await registrar();

        assert.ok(mensaje.includes("registrado correctamente"));
        assert.ok((await tabla()).includes("Juan Perez"));
        assert.equal(await total(), "1");
    });

    it("HU02 - Registrar - Negativa", async function () {
        await login();
        await registrar();

        const mensaje = await registrar(
            "Pedro Lopez",
            "2026-0001",
            "pedro@example.com"
        );

        assert.ok(mensaje.includes("Ya existe"));
        assert.equal(await total(), "1");
    });

    it("HU02 - Registrar - Limites", async function () {
        await login();

        const nombre = "A".repeat(60);

        await registrar(nombre);

        assert.ok((await tabla()).includes(nombre));
        assert.equal(await total(), "1");
    });

    // HU03 - CONSULTAR ESTUDIANTES

    it("HU03 - Consultar - Camino feliz", async function () {
        await login();
        await registrar();

        await registrar(
            "Maria Lopez",
            "2026-0002",
            "maria@example.com"
        );

        await escribir("searchInput", "Juan");

        assert.ok((await tabla()).includes("Juan Perez"));
        assert.ok(!(await tabla()).includes("Maria Lopez"));
    });

    it("HU03 - Consultar - Negativa", async function () {
        await login();
        await registrar();

        await escribir("searchInput", "Inexistente");

        assert.ok((await tabla()).includes("No hay estudiantes"));
    });

    it("HU03 - Consultar - Limites", async function () {
        await login();
        await registrar();

        await escribir("searchInput", "Juan");
        await escribir("searchInput", "");

        assert.ok((await tabla()).includes("Juan Perez"));
        assert.equal(await total(), "1");
    });

    // HU04 - ACTUALIZAR ESTUDIANTE

    it("HU04 - Actualizar - Camino feliz", async function () {
        await login();
        await registrar();

        await driver.findElement(
            By.css("button.action-button:not(.delete-button)")
        ).click();

        await escribir("nombre", "Juan Actualizado");
        await click("submitButton");

        const mensaje = await aceptarAlerta();

        assert.ok(mensaje.includes("actualizado correctamente"));
        assert.ok((await tabla()).includes("Juan Actualizado"));
        assert.equal(await total(), "1");
    });

    it("HU04 - Actualizar - Negativa", async function () {
        await login();
        await registrar();

        await driver.findElement(
            By.css("button.action-button:not(.delete-button)")
        ).click();

        await escribir("nombre", "");
        await click("submitButton");

        const valido = await driver.executeScript(
            "return document.getElementById('nombre').validity.valid"
        );

        assert.equal(valido, false);
        assert.ok((await tabla()).includes("Juan Perez"));
    });

    it("HU04 - Actualizar - Limites", async function () {
        await login();
        await registrar();

        await driver.findElement(
            By.css("button.action-button:not(.delete-button)")
        ).click();

        await escribir("nombre", "AB");
        await click("submitButton");

        const mensaje = await aceptarAlerta();

        assert.ok(mensaje.includes("actualizado correctamente"));
        assert.ok((await tabla()).includes("AB"));
    });

    // HU05 - ELIMINAR ESTUDIANTE

    it("HU05 - Eliminar - Camino feliz", async function () {
        await login();
        await registrar();

        await registrar(
            "Maria Lopez",
            "2026-0002",
            "maria@example.com"
        );

        await driver.findElement(
            By.css(".delete-button")
        ).click();

        await aceptarAlerta();
        await aceptarAlerta();

        assert.equal(await total(), "1");
        assert.ok(!(await tabla()).includes("Juan Perez"));
        assert.ok((await tabla()).includes("Maria Lopez"));
    });

    it("HU05 - Eliminar - Negativa", async function () {
        await login();
        await registrar();

        await driver.findElement(
            By.css(".delete-button")
        ).click();

        await driver.wait(until.alertIsPresent(), 5000);
        await driver.switchTo().alert().dismiss();

        assert.equal(await total(), "1");
        assert.ok((await tabla()).includes("Juan Perez"));
    });

    it("HU05 - Eliminar - Limites", async function () {
        await login();
        await registrar();

        await driver.findElement(
            By.css(".delete-button")
        ).click();

        await aceptarAlerta();
        await aceptarAlerta();

        assert.equal(await total(), "0");
        assert.ok((await tabla()).includes("No hay estudiantes"));

        const botones = await driver.findElements(
            By.css(".delete-button")
        );

        assert.equal(botones.length, 0);
    });

});
