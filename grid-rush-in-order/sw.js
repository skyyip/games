// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-9d344bb1c00a.js');self.addEventListener('install',()=>self.skipWaiting());