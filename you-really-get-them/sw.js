// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-667a4f2a2f06.js');self.addEventListener('install',()=>self.skipWaiting());