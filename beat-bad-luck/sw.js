// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-499c9dc0be33.js');self.addEventListener('install',()=>self.skipWaiting());