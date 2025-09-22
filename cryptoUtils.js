// Utility functions for encryption and decryption

async function encryptText(text, algorithm, key) {
  switch (algorithm) {
    case 'aes':
      return await aesEncrypt(text, key);
    case 'chacha20':
      return chacha20Encrypt(text, key);
    case 'blowfish':
      return blowfishEncrypt(text, key);
    case 'twofish':
      return twofishEncrypt(text, key);
    case 'caesar':
      return caesarEncrypt(text, parseInt(key) || 3);
    case 'base64':
      return btoa(unescape(encodeURIComponent(text)));
    default:
      throw new Error('Неподдерживаемый алгоритм');
  }
}

async function decryptText(text, algorithm, key) {
  switch (algorithm) {
    case 'aes':
      return await aesDecrypt(text, key);
    case 'chacha20':
      return chacha20Decrypt(text, key);
    case 'blowfish':
      return blowfishDecrypt(text, key);
    case 'twofish':
      return twofishDecrypt(text, key);
    case 'caesar':
      return caesarDecrypt(text, parseInt(key) || 3);
    case 'base64':
      try {
        return decodeURIComponent(escape(atob(text)));
      } catch (e) {
        throw new Error('Неверный формат Base64');
      }
    default:
      throw new Error('Неподдерживаемый алгоритм');
  }
}

// Real AES-256-GCM encryption using Web Crypto API
async function aesEncrypt(text, keyString) {
  if (!keyString) throw new Error('Необходим ключ для AES шифрования');
  
  try {
    // Create key from string
    const keyMaterial = await crypto.subtle.importKey(
      'raw',
      new TextEncoder().encode(keyString.padEnd(32, '0').slice(0, 32)),
      { name: 'AES-GCM' },
      false,
      ['encrypt']
    );
    
    // Generate random IV
    const iv = crypto.getRandomValues(new Uint8Array(12));
    
    // Encrypt the text
    const encrypted = await crypto.subtle.encrypt(
      { name: 'AES-GCM', iv: iv },
      keyMaterial,
      new TextEncoder().encode(text)
    );
    
    // Combine IV and encrypted data
    const combined = new Uint8Array(iv.length + encrypted.byteLength);
    combined.set(iv);
    combined.set(new Uint8Array(encrypted), iv.length);
    
    return btoa(String.fromCharCode(...combined));
  } catch (e) {
    throw new Error('Ошибка AES шифрования: ' + e.message);
  }
}

async function aesDecrypt(encryptedText, keyString) {
  if (!keyString) throw new Error('Необходим ключ для AES расшифровки');
  
  try {
    // Decode base64
    const combined = Uint8Array.from(atob(encryptedText), c => c.charCodeAt(0));
    
    // Extract IV and encrypted data
    const iv = combined.slice(0, 12);
    const encrypted = combined.slice(12);
    
    // Create key from string
    const keyMaterial = await crypto.subtle.importKey(
      'raw',
      new TextEncoder().encode(keyString.padEnd(32, '0').slice(0, 32)),
      { name: 'AES-GCM' },
      false,
      ['decrypt']
    );
    
    // Decrypt
    const decrypted = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: iv },
      keyMaterial,
      encrypted
    );
    
    return new TextDecoder().decode(decrypted);
  } catch (e) {
    throw new Error('Ошибка AES расшифровки: неверный ключ или данные');
  }
}

// Caesar cipher implementation
function caesarEncrypt(text, shift) {
  return text.replace(/[a-zA-Zа-яА-Я]/g, function(char) {
    const start = char <= 'Z' ? 65 : (char <= 'z' ? 97 : (char <= 'Я' ? 1040 : 1072));
    const range = char <= 'Z' || char <= 'z' ? 26 : 33;
    return String.fromCharCode(((char.charCodeAt(0) - start + shift) % range) + start);
  });
}

function caesarDecrypt(text, shift) {
  return caesarEncrypt(text, -shift);
}

// ChaCha20 stream cipher implementation
function chacha20Encrypt(text, key) {
  if (!key) throw new Error('Необходим ключ для ChaCha20 шифрования');
  
  const encryptionKey = key.padEnd(32, '0').slice(0, 32);
  const nonce = '12345678'; // 8-byte nonce
  let keystream = generateChaCha20Keystream(encryptionKey, nonce, text.length);
  
  let result = '';
  for (let i = 0; i < text.length; i++) {
    result += String.fromCharCode(text.charCodeAt(i) ^ keystream[i]);
  }
  return btoa(result);
}

function chacha20Decrypt(text, key) {
  if (!key) throw new Error('Необходим ключ для ChaCha20 расшифровки');
  
  try {
    const encryptionKey = key.padEnd(32, '0').slice(0, 32);
    const nonce = '12345678';
    const decodedText = atob(text);
    let keystream = generateChaCha20Keystream(encryptionKey, nonce, decodedText.length);
    
    let result = '';
    for (let i = 0; i < decodedText.length; i++) {
      result += String.fromCharCode(decodedText.charCodeAt(i) ^ keystream[i]);
    }
    return result;
  } catch (e) {
    throw new Error('Ошибка расшифровки ChaCha20');
  }
}

function generateChaCha20Keystream(key, nonce, length) {
  let keystream = [];
  let counter = 0;
  
  while (keystream.length < length) {
    let state = new Array(16);
    
    // Initialize state with constants, key, counter, and nonce
    state[0] = 0x61707865; state[1] = 0x3320646e;
    state[2] = 0x79622d32; state[3] = 0x6b206574;
    
    // Add key
    for (let i = 0; i < 8; i++) {
      state[4 + i] = key.charCodeAt(i * 4) | 
                     (key.charCodeAt(i * 4 + 1) << 8) |
                     (key.charCodeAt(i * 4 + 2) << 16) |
                     (key.charCodeAt(i * 4 + 3) << 24);
    }
    
    state[12] = counter++;
    state[13] = 0;
    
    // Add nonce
    state[14] = nonce.charCodeAt(0) | (nonce.charCodeAt(1) << 8) |
                (nonce.charCodeAt(2) << 16) | (nonce.charCodeAt(3) << 24);
    state[15] = nonce.charCodeAt(4) | (nonce.charCodeAt(5) << 8) |
                (nonce.charCodeAt(6) << 16) | (nonce.charCodeAt(7) << 24);
    
    // ChaCha20 quarter rounds
    for (let i = 0; i < 20; i += 2) {
      quarterRound(state, 0, 4, 8, 12);
      quarterRound(state, 1, 5, 9, 13);
      quarterRound(state, 2, 6, 10, 14);
      quarterRound(state, 3, 7, 11, 15);
      quarterRound(state, 0, 5, 10, 15);
      quarterRound(state, 1, 6, 11, 12);
      quarterRound(state, 2, 7, 8, 13);
      quarterRound(state, 3, 4, 9, 14);
    }
    
    // Generate keystream bytes
    for (let i = 0; i < 16 && keystream.length < length; i++) {
      keystream.push((state[i] >>> 0) & 0xFF);
      keystream.push((state[i] >>> 8) & 0xFF);
      keystream.push((state[i] >>> 16) & 0xFF);
      keystream.push((state[i] >>> 24) & 0xFF);
    }
  }
  
  return keystream.slice(0, length);
}

function quarterRound(state, a, b, c, d) {
  state[a] = (state[a] + state[b]) >>> 0;
  state[d] = ((state[d] ^ state[a]) << 16) | ((state[d] ^ state[a]) >>> 16);
  state[c] = (state[c] + state[d]) >>> 0;
  state[b] = ((state[b] ^ state[c]) << 12) | ((state[b] ^ state[c]) >>> 20);
  state[a] = (state[a] + state[b]) >>> 0;
  state[d] = ((state[d] ^ state[a]) << 8) | ((state[d] ^ state[a]) >>> 24);
  state[c] = (state[c] + state[d]) >>> 0;
  state[b] = ((state[b] ^ state[c]) << 7) | ((state[b] ^ state[c]) >>> 25);
}

// Blowfish block cipher implementation
function blowfishEncrypt(text, key) {
  if (!key) throw new Error('Необходим ключ для Blowfish шифрования');
  
  const encryptionKey = key.padEnd(56, '0').slice(0, 56); // Max 448 bits
  const pArray = generateBlowfishPArray(encryptionKey);
  const sBoxes = generateBlowfishSBoxes(encryptionKey);
  
  // Pad text to 8-byte blocks
  while (text.length % 8 !== 0) text += '\0';
  
  let result = '';
  for (let i = 0; i < text.length; i += 8) {
    const block = text.substr(i, 8);
    const encrypted = blowfishEncryptBlock(block, pArray, sBoxes);
    result += encrypted;
  }
  
  return btoa(result);
}

function blowfishDecrypt(text, key) {
  if (!key) throw new Error('Необходим ключ для Blowfish расшифровки');
  
  try {
    const encryptionKey = key.padEnd(56, '0').slice(0, 56);
    const pArray = generateBlowfishPArray(encryptionKey);
    const sBoxes = generateBlowfishSBoxes(encryptionKey);
    
    const decodedText = atob(text);
    let result = '';
    
    for (let i = 0; i < decodedText.length; i += 8) {
      const block = decodedText.substr(i, 8);
      const decrypted = blowfishDecryptBlock(block, pArray, sBoxes);
      result += decrypted;
    }
    
    return result.replace(/\0+$/, ''); // Remove padding
  } catch (e) {
    throw new Error('Ошибка расшифровки Blowfish');
  }
}

function generateBlowfishPArray(key) {
  const pArray = [
    0x243f6a88, 0x85a308d3, 0x13198a2e, 0x03707344,
    0xa4093822, 0x299f31d0, 0x082efa98, 0xec4e6c89,
    0x452821e6, 0x38d01377, 0xbe5466cf, 0x34e90c6c,
    0xc0ac29b7, 0xc97c50dd, 0x3f84d5b5, 0xb5470917,
    0x9216d5d9, 0x8979fb1b
  ];
  
  let keyIndex = 0;
  for (let i = 0; i < 18; i++) {
    let keyWord = 0;
    for (let j = 0; j < 4; j++) {
      keyWord = (keyWord << 8) | key.charCodeAt(keyIndex % key.length);
      keyIndex++;
    }
    pArray[i] ^= keyWord;
  }
  
  return pArray;
}

function generateBlowfishSBoxes(key) {
  // Simplified S-boxes for educational purposes
  const sBoxes = [[], [], [], []];
  
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 256; j++) {
      sBoxes[i][j] = (j * (i + 1) * key.charCodeAt(j % key.length)) >>> 0;
    }
  }
  
  return sBoxes;
}

function blowfishEncryptBlock(block, pArray, sBoxes) {
  let left = block.charCodeAt(0) << 24 | block.charCodeAt(1) << 16 | 
             block.charCodeAt(2) << 8 | block.charCodeAt(3);
  let right = block.charCodeAt(4) << 24 | block.charCodeAt(5) << 16 | 
              block.charCodeAt(6) << 8 | block.charCodeAt(7);
  
  for (let i = 0; i < 16; i++) {
    left ^= pArray[i];
    right ^= blowfishF(left, sBoxes);
    [left, right] = [right, left];
  }
  
  [left, right] = [right, left];
  right ^= pArray[16];
  left ^= pArray[17];
  
  let result = '';
  result += String.fromCharCode((left >>> 24) & 0xFF);
  result += String.fromCharCode((left >>> 16) & 0xFF);
  result += String.fromCharCode((left >>> 8) & 0xFF);
  result += String.fromCharCode(left & 0xFF);
  result += String.fromCharCode((right >>> 24) & 0xFF);
  result += String.fromCharCode((right >>> 16) & 0xFF);
  result += String.fromCharCode((right >>> 8) & 0xFF);
  result += String.fromCharCode(right & 0xFF);
  
  return result;
}

function blowfishDecryptBlock(block, pArray, sBoxes) {
  let left = block.charCodeAt(0) << 24 | block.charCodeAt(1) << 16 | 
             block.charCodeAt(2) << 8 | block.charCodeAt(3);
  let right = block.charCodeAt(4) << 24 | block.charCodeAt(5) << 16 | 
              block.charCodeAt(6) << 8 | block.charCodeAt(7);
  
  for (let i = 17; i > 1; i--) {
    left ^= pArray[i];
    right ^= blowfishF(left, sBoxes);
    [left, right] = [right, left];
  }
  
  [left, right] = [right, left];
  right ^= pArray[1];
  left ^= pArray[0];
  
  let result = '';
  result += String.fromCharCode((left >>> 24) & 0xFF);
  result += String.fromCharCode((left >>> 16) & 0xFF);
  result += String.fromCharCode((left >>> 8) & 0xFF);
  result += String.fromCharCode(left & 0xFF);
  result += String.fromCharCode((right >>> 24) & 0xFF);
  result += String.fromCharCode((right >>> 16) & 0xFF);
  result += String.fromCharCode((right >>> 8) & 0xFF);
  result += String.fromCharCode(right & 0xFF);
  
  return result;
}

function blowfishF(x, sBoxes) {
  const a = (x >>> 24) & 0xFF;
  const b = (x >>> 16) & 0xFF;
  const c = (x >>> 8) & 0xFF;
  const d = x & 0xFF;
  
  return ((sBoxes[0][a] + sBoxes[1][b]) ^ sBoxes[2][c]) + sBoxes[3][d];
}

// Twofish block cipher implementation
function twofishEncrypt(text, key) {
  if (!key) throw new Error('Необходим ключ для Twofish шифрования');
  
  const encryptionKey = key.padEnd(32, '0').slice(0, 32); // 256-bit key
  const subKeys = generateTwofishSubKeys(encryptionKey);
  const sBoxes = generateTwofishSBoxes(encryptionKey);
  
  // Pad text to 16-byte blocks
  while (text.length % 16 !== 0) text += '\0';
  
  let result = '';
  for (let i = 0; i < text.length; i += 16) {
    const block = text.substr(i, 16);
    const encrypted = twofishEncryptBlock(block, subKeys, sBoxes);
    result += encrypted;
  }
  
  return btoa(result);
}

function twofishDecrypt(text, key) {
  if (!key) throw new Error('Необходим ключ для Twofish расшифровки');
  
  try {
    const encryptionKey = key.padEnd(32, '0').slice(0, 32);
    const subKeys = generateTwofishSubKeys(encryptionKey);
    const sBoxes = generateTwofishSBoxes(encryptionKey);
    
    const decodedText = atob(text);
    let result = '';
    
    for (let i = 0; i < decodedText.length; i += 16) {
      const block = decodedText.substr(i, 16);
      const decrypted = twofishDecryptBlock(block, subKeys, sBoxes);
      result += decrypted;
    }
    
    return result.replace(/\0+$/, ''); // Remove padding
  } catch (e) {
    throw new Error('Ошибка расшифровки Twofish');
  }
}

function generateTwofishSubKeys(key) {
  const subKeys = [];
  for (let i = 0; i < 40; i++) {
    let subKey = 0;
    for (let j = 0; j < 4; j++) {
      subKey |= key.charCodeAt((i * 4 + j) % key.length) << (j * 8);
    }
    subKeys.push(subKey >>> 0);
  }
  return subKeys;
}

function generateTwofishSBoxes(key) {
  const sBoxes = [[], [], [], []];
  
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 256; j++) {
      const keyByte = key.charCodeAt((i + j) % key.length);
      sBoxes[i][j] = ((j * keyByte * (i + 1)) ^ (j << 2)) & 0xFF;
    }
  }
  
  return sBoxes;
}

function twofishEncryptBlock(block, subKeys, sBoxes) {
  // Convert block to 32-bit words
  let words = [];
  for (let i = 0; i < 4; i++) {
    let word = 0;
    for (let j = 0; j < 4; j++) {
      word |= block.charCodeAt(i * 4 + j) << (j * 8);
    }
    words.push(word >>> 0);
  }
  
  // Input whitening
  for (let i = 0; i < 4; i++) {
    words[i] ^= subKeys[i];
  }
  
  // 16 rounds
  for (let round = 0; round < 16; round++) {
    const t0 = twofishG(words[0], sBoxes);
    const t1 = twofishG(((words[1] << 8) | (words[1] >>> 24)) >>> 0, sBoxes);
    
    words[2] = ((words[2] ^ (t0 + t1 + subKeys[8 + 2 * round])) >>> 1) | ((words[2] ^ (t0 + t1 + subKeys[8 + 2 * round])) << 31);
    words[3] = ((words[3] << 1) | (words[3] >>> 31)) ^ (t0 + 2 * t1 + subKeys[9 + 2 * round]);
    
    // Swap words
    [words[0], words[1], words[2], words[3]] = [words[2], words[3], words[0], words[1]];
  }
  
  // Swap back and output whitening
  [words[0], words[1], words[2], words[3]] = [words[2], words[3], words[0], words[1]];
  for (let i = 0; i < 4; i++) {
    words[i] ^= subKeys[4 + i];
  }
  
  // Convert back to string
  let result = '';
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 4; j++) {
      result += String.fromCharCode((words[i] >>> (j * 8)) & 0xFF);
    }
  }
  
  return result;
}

function twofishDecryptBlock(block, subKeys, sBoxes) {
  // Convert block to 32-bit words
  let words = [];
  for (let i = 0; i < 4; i++) {
    let word = 0;
    for (let j = 0; j < 4; j++) {
      word |= block.charCodeAt(i * 4 + j) << (j * 8);
    }
    words.push(word >>> 0);
  }
  
  // Input whitening
  for (let i = 0; i < 4; i++) {
    words[i] ^= subKeys[4 + i];
  }
  
  // 16 rounds in reverse
  for (let round = 15; round >= 0; round--) {
    [words[0], words[1], words[2], words[3]] = [words[2], words[3], words[0], words[1]];
    
    const t0 = twofishG(words[0], sBoxes);
    const t1 = twofishG(((words[1] << 8) | (words[1] >>> 24)) >>> 0, sBoxes);
    
    words[2] = ((words[2] << 1) | (words[2] >>> 31)) ^ (t0 + t1 + subKeys[8 + 2 * round]);
    words[3] = ((words[3] ^ (t0 + 2 * t1 + subKeys[9 + 2 * round])) << 1) | ((words[3] ^ (t0 + 2 * t1 + subKeys[9 + 2 * round])) >>> 31);
  }
  
  // Output whitening
  for (let i = 0; i < 4; i++) {
    words[i] ^= subKeys[i];
  }
  
  // Convert back to string
  let result = '';
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 4; j++) {
      result += String.fromCharCode((words[i] >>> (j * 8)) & 0xFF);
    }
  }
  
  return result;
}

function twofishG(x, sBoxes) {
  const a = x & 0xFF;
  const b = (x >>> 8) & 0xFF;
  const c = (x >>> 16) & 0xFF;
  const d = (x >>> 24) & 0xFF;
  
  return sBoxes[0][a] ^ sBoxes[1][b] ^ sBoxes[2][c] ^ sBoxes[3][d];
}

// Digital signature functions (simplified RSA implementation)
function generateSimpleRSAKeys() {
  // Simplified key generation for demo purposes
  const privateKey = btoa(Date.now() + Math.random()).slice(0, 64);
  const publicKey = btoa(Date.now() + Math.random() + 'public').slice(0, 64);
  
  return {
    privateKey: privateKey,
    publicKey: publicKey
  };
}

async function simpleHash(message) {
  // Simple hash function for demo (in real world use SHA-256)
  let hash = 0;
  for (let i = 0; i < message.length; i++) {
    const char = message.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32bit integer
  }
  return Math.abs(hash).toString(16);
}

function rsaSign(hash, privateKey) {
  // Simplified signing process
  let signature = '';
  for (let i = 0; i < hash.length; i++) {
    const hashChar = hash.charCodeAt(i);
    const keyChar = privateKey.charCodeAt(i % privateKey.length);
    const signedChar = String.fromCharCode((hashChar + keyChar) % 256);
    signature += signedChar;
  }
  return btoa(signature);
}

function rsaVerify(hash, signature, publicKey) {
  try {
    const decodedSignature = atob(signature);
    let recoveredHash = '';
    
    for (let i = 0; i < decodedSignature.length; i++) {
      const signChar = decodedSignature.charCodeAt(i);
      const keyChar = publicKey.charCodeAt(i % publicKey.length);
      const recoveredChar = String.fromCharCode((signChar - keyChar + 256) % 256);
      recoveredHash += recoveredChar;
    }
    
    return recoveredHash === hash;
  } catch (e) {
    return false;
  }
}
