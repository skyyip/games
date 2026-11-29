// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-fe38b80ced6d.js');self.addEventListener('install',()=>self.skipWaiting());