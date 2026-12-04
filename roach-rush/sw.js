// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-5378f8644a53.js');self.addEventListener('install',()=>self.skipWaiting());