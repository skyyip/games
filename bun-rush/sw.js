// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-4784c49f2eb2.js');self.addEventListener('install',()=>self.skipWaiting());