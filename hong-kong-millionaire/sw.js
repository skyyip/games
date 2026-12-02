// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-7dee66ad4613.js');self.addEventListener('install',()=>self.skipWaiting());