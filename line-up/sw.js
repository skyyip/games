// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-33df5f511d56.js');self.addEventListener('install',()=>self.skipWaiting());