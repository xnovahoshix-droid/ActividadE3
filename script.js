let aesKey;
let rsaKeys;
let iv;

async function generarRSA() {
    rsaKeys = await window.crypto.subtle.generateKey(
        {
            name: "RSA-OAEP",
            modulusLength: 2048,
            publicExponent: new Uint8Array([1, 0, 1]),
            hash: "SHA-256"
        },
        true,
        ["encrypt", "decrypt"]
    );
}
generarRSA();

// CIFRAR
async function cifrar() {
    const mensaje = document.getElementById("mensaje").value;

    aesKey = await crypto.subtle.generateKey(
        { name: "AES-GCM", length: 256 },
        true,
        ["encrypt", "decrypt"]
    );

    iv = crypto.getRandomValues(new Uint8Array(12));

    const encoder = new TextEncoder();
    const data = encoder.encode(mensaje);

    const cifrado = await crypto.subtle.encrypt(
        { name: "AES-GCM", iv: iv },
        aesKey,
        data
    );

    const rawKey = await crypto.subtle.exportKey("raw", aesKey);

    const claveCifrada = await crypto.subtle.encrypt(
        { name: "RSA-OAEP" },
        rsaKeys.publicKey,
        rawKey
    );

    document.getElementById("mensajeCifrado").value = btoa(
        String.fromCharCode(...new Uint8Array(cifrado))
    );

    document.getElementById("claveCifrada").value = btoa(
        String.fromCharCode(...new Uint8Array(claveCifrada))
    );
}

// DESCIFRAR
async function descifrar() {
    const mensajeCifrado = document.getElementById("mensajeCifrado").value;
    const claveCifrada = document.getElementById("claveCifrada").value;

    const cifradoBytes = Uint8Array.from(atob(mensajeCifrado), c => c.charCodeAt(0));
    const claveBytes = Uint8Array.from(atob(claveCifrada), c => c.charCodeAt(0));

    const rawKey = await crypto.subtle.decrypt(
        { name: "RSA-OAEP" },
        rsaKeys.privateKey,
        claveBytes
    );

    const aesKeyDescifrada = await crypto.subtle.importKey(
        "raw",
        rawKey,
        { name: "AES-GCM" },
        true,
        ["decrypt"]
    );

    const descifrado = await crypto.subtle.decrypt(
        { name: "AES-GCM", iv: iv },
        aesKeyDescifrada,
        cifradoBytes
    );

    const decoder = new TextDecoder();
    alert("Mensaje descifrado: " + decoder.decode(descifrado));
}