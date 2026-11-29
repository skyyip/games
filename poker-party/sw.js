// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-173f8a2e05f9.js');self.addEventListener('install',()=>self.skipWaiting());