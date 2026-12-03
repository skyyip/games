// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-4a1a3a642340.js');self.addEventListener('install',()=>self.skipWaiting());