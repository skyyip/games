// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-af8ee2074ced.js');self.addEventListener('install',()=>self.skipWaiting());