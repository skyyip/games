// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-6d52abf3ae43.js');self.addEventListener('install',()=>self.skipWaiting());