// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-e39d68231d51.js');self.addEventListener('install',()=>self.skipWaiting());