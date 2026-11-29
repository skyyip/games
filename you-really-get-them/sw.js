// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-92f8d77b1b84.js');self.addEventListener('install',()=>self.skipWaiting());