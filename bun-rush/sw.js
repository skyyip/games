// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-2ad93c611d78.js');self.addEventListener('install',()=>self.skipWaiting());