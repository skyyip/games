// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-ddc2e46bed7e.js');self.addEventListener('install',()=>self.skipWaiting());