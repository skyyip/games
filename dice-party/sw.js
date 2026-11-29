// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-43d758acb665.js');self.addEventListener('install',()=>self.skipWaiting());