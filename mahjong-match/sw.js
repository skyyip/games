// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-899d078b3456.js');self.addEventListener('install',()=>self.skipWaiting());