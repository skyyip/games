// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-92ec97ebae4e.js');self.addEventListener('install',()=>self.skipWaiting());