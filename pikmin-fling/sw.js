// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-9b2acf4bc4ba.js');self.addEventListener('install',()=>self.skipWaiting());