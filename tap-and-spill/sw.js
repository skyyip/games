// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-8b8c3acf6789.js');self.addEventListener('install',()=>self.skipWaiting());