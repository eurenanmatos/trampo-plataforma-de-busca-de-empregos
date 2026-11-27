USE labdb;

UPDATE categories
SET name = 'Administrativo',
    description = 'Vagas administrativas e de escritório'
WHERE id = 1;

UPDATE categories
SET name = 'Tecnologia',
    description = 'Vagas de tecnologia e informática'
WHERE id = 2;


INSERT INTO categories (name, description)
SELECT 'Vendas', 'Vagas de vendas e atendimento comercial'
WHERE NOT EXISTS (
    SELECT 1 FROM categories WHERE name = 'Vendas'
);

INSERT INTO categories (name, description)
SELECT 'Serviços Gerais', 'Vagas de serviços gerais e apoio'
WHERE NOT EXISTS (
    SELECT 1 FROM categories WHERE name = 'Serviços Gerais'
);

CREATE TABLE IF NOT EXISTS jobs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    category_id INT NOT NULL,
    title VARCHAR(120) NOT NULL,
    company VARCHAR(120) NOT NULL,
    description TEXT NOT NULL,
    location VARCHAR(150) NOT NULL,
    work_model VARCHAR(20) NOT NULL,
    work_schedule VARCHAR(120) NOT NULL,
    salary_min DECIMAL(10,2) NULL,
    salary_max DECIMAL(10,2) NULL,
    experience_level VARCHAR(30) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'aberta',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_jobs_category
        FOREIGN KEY (category_id)
        REFERENCES categories(id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,

    CONSTRAINT chk_jobs_salary
        CHECK (
            (salary_min IS NULL OR salary_min >= 0)
            AND (salary_max IS NULL OR salary_max >= 0)
            AND (
                salary_min IS NULL
                OR salary_max IS NULL
                OR salary_min <= salary_max
            )
        ),

    CONSTRAINT chk_jobs_work_model
        CHECK (work_model IN ('presencial', 'hibrido', 'remoto')),

    CONSTRAINT chk_jobs_experience
        CHECK (
            experience_level IN (
                'sem_experiencia',
                'junior',
                'pleno',
                'senior'
            )
        ),

    CONSTRAINT chk_jobs_status
        CHECK (status IN ('aberta', 'fechada'))
);
