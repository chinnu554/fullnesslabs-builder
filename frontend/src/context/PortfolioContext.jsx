import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { portfolioService } from '../services/portfolio.service';
import { projectService } from '../services/project.service';
import { templateService } from '../services/template.service';
import { extractApiError } from '../utils/formatters';

export const PortfolioContext = createContext(null);

export function PortfolioProvider({ children }) {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const [portfolio, setPortfolio] = useState(null);
  const [projects, setProjects] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const loadPortfolioData = useCallback(async () => {
    if (!isAuthenticated) {
      setPortfolio(null);
      setProjects([]);
      setError(null);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const [templatesList, portfolioResult] = await Promise.all([
        templateService.list().catch(() => []),
        portfolioService.getMe().catch((err) => {
          if (err?.response?.status === 404) {
            return null;
          }
          throw err;
        }),
      ]);

      setTemplates(templatesList);
      setPortfolio(portfolioResult);

      if (portfolioResult) {
        const projectList = await projectService.list();
        setProjects(projectList);
      } else {
        setProjects([]);
      }
    } catch (err) {
      setError(extractApiError(err, 'Failed to load portfolio data'));
    } finally {
      setIsLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (!authLoading) {
      loadPortfolioData();
    }
  }, [authLoading, loadPortfolioData]);

  const createPortfolio = useCallback(async (payload) => {
    const created = await portfolioService.create(payload);
    await loadPortfolioData();
    return created;
  }, [loadPortfolioData]);

  const updatePortfolio = useCallback(async (payload) => {
    const updated = await portfolioService.updateMe(payload);
    setPortfolio((prev) =>
      prev
        ? {
            ...prev,
            ...updated,
            templateId: prev.templateId,
            domains: prev.domains,
          }
        : updated
    );
    return updated;
  }, []);

  const selectTemplate = useCallback(async (templateId) => {
    const result = await templateService.selectTemplate(templateId);
    setPortfolio((prev) =>
      prev
        ? {
            ...prev,
            templateId: result.template,
          }
        : prev
    );
    return result;
  }, []);

  const publish = useCallback(async () => {
    const result = await portfolioService.publish();
    setPortfolio((prev) =>
      prev
        ? {
            ...prev,
            status: result.status,
            publishedAt: result.publishedAt,
          }
        : prev
    );
    return result;
  }, []);

  const unpublish = useCallback(async () => {
    const result = await portfolioService.unpublish();
    setPortfolio((prev) =>
      prev
        ? {
            ...prev,
            status: result.status,
          }
        : prev
    );
    return result;
  }, []);

  const deletePortfolio = useCallback(async () => {
    await portfolioService.deleteMe();
    setPortfolio(null);
    setProjects([]);
  }, []);

  const value = useMemo(
    () => ({
      portfolio,
      projects,
      templates,
      isLoading,
      error,
      setPortfolio,
      setProjects,
      reloadPortfolio: loadPortfolioData,
      createPortfolio,
      updatePortfolio,
      selectTemplate,
      publish,
      unpublish,
      deletePortfolio,
    }),
    [
      portfolio,
      projects,
      templates,
      isLoading,
      error,
      loadPortfolioData,
      createPortfolio,
      updatePortfolio,
      selectTemplate,
      publish,
      unpublish,
      deletePortfolio,
    ]
  );

  return <PortfolioContext.Provider value={value}>{children}</PortfolioContext.Provider>;
}
