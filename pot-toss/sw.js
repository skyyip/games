// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-5c4c88a15669.js');self.addEventListener('install',()=>self.skipWaiting());