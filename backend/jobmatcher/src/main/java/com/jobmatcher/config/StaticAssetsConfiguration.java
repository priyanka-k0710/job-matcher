package com.jobmatcher.config;

import org.springframework.boot.web.server.MimeMappings;
import org.springframework.boot.web.server.WebServerFactoryCustomizer;
import org.springframework.boot.web.servlet.server.ConfigurableServletWebServerFactory;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class StaticAssetsConfiguration {
    // PDF.js loads its worker as a browser ES module from the same Spring Boot service.
    // Embedded Tomcat does not otherwise recognize .mjs in this Spring Boot version.
    @Bean
    WebServerFactoryCustomizer<ConfigurableServletWebServerFactory> javascriptModuleMimeType() {
        return factory -> {
            MimeMappings mappings = new MimeMappings(MimeMappings.DEFAULT);
            mappings.add("mjs", "text/javascript");
            factory.setMimeMappings(mappings);
        };
    }
}
