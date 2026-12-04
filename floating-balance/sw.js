// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-442cc60b8e54.js');self.addEventListener('install',()=>self.skipWaiting());